import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { CreateOrderPayload, Order, OrderListResponse, OrderQuery, OrderStatus, Pagination, RequestStatus } from '@/types';
import { ORDER_STATUSES } from '@/types';
import { orderService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

const emptyCounts = () => Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;

interface OrderState {
  /** Admin: current page of all orders. */
  all: Order[];
  pagination: Pagination | null;
  statusCounts: Record<OrderStatus, number>;
  /** Orders of the logged-in user. */
  mine: Order[];
  status: RequestStatus;
  placing: boolean;
}

const initialState: OrderState = {
  all: [],
  pagination: null,
  statusCounts: emptyCounts(),
  mine: [],
  status: 'idle',
  placing: false,
};

export const fetchAllOrders = createAsyncThunk<OrderListResponse, OrderQuery | undefined, ThunkConfig>(
  'orders/fetchAll',
  async (query = {}, { rejectWithValue }) => {
    try {
      return await orderService.getAll(query);
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const fetchMyOrders = createAsyncThunk<Order[], void, ThunkConfig>('orders/fetchMine', async (_, { rejectWithValue }) => {
  try {
    return (await orderService.getMine()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

export const placeOrder = createAsyncThunk<Order, CreateOrderPayload, ThunkConfig>(
  'orders/place',
  async (payload, { rejectWithValue }) => {
    try {
      return (await orderService.create(payload)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

export const updateOrderStatus = createAsyncThunk<Order, { id: string; status: OrderStatus }, ThunkConfig>(
  'orders/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      return (await orderService.updateStatus(id, status)).data;
    } catch (error) {
      return rejectWithValue(toErrorMessage(error));
    }
  },
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.all = action.payload.data;
        state.pagination = action.payload.pagination;
        state.statusCounts = action.payload.statusCounts;
      })
      .addCase(fetchAllOrders.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.mine = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state) => {
        state.status = 'failed';
      })
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.mine.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placing = false;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const previous = state.all.find((o) => o._id === action.payload._id);
        if (previous && previous.status !== action.payload.status) {
          state.statusCounts[previous.status] -= 1;
          state.statusCounts[action.payload.status] += 1;
        }
        state.all = state.all.map((o) => (o._id === action.payload._id ? action.payload : o));
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default orderSlice.reducer;
