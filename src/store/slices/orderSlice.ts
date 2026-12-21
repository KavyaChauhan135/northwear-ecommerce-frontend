import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { CreateOrderPayload, Order, OrderStatus, RequestStatus } from '@/types';
import { orderService } from '@/services';
import { toErrorMessage, type ThunkConfig } from '../thunkUtils';
import { logoutUser, sessionExpired } from './authSlice';

interface OrderState {
  /** All orders (admin). */
  all: Order[];
  /** Orders of the logged-in user. */
  mine: Order[];
  status: RequestStatus;
  placing: boolean;
  error: string | null;
}

const initialState: OrderState = { all: [], mine: [], status: 'idle', placing: false, error: null };

export const fetchAllOrders = createAsyncThunk<Order[], void, ThunkConfig>('orders/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return (await orderService.getAll()).data;
  } catch (error) {
    return rejectWithValue(toErrorMessage(error));
  }
});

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
        state.error = null;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.all = action.payload;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load orders';
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.mine = action.payload;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load orders';
      })
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placing = false;
        state.mine.unshift(action.payload);
        state.all.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placing = false;
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const replace = (o: Order) => (o._id === action.payload._id ? action.payload : o);
        state.all = state.all.map(replace);
        state.mine = state.mine.map(replace);
      })
      .addCase(logoutUser.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState);
  },
});

export default orderSlice.reducer;
