import type { Order } from "@/types";
import { products } from "./products";

const p = (index: number) => products[index];

export const orders: Order[] = [
  {
    _id: "665f4d5e6f7a8b9c0d1e2f01",
    user: {
      _id: "665f3c4d5e6f7a8b9c0d1e02",
      name: "Rahul Sharma",
      email: "rahul@example.com",
    },
    items: [
      {
        product: p(0)._id,
        name: p(0).name,
        image: p(0).images[0],
        price: p(0).price,
        size: "M",
        color: p(0).colors[0],
        quantity: 1,
      },
      {
        product: p(12)._id,
        name: p(12).name,
        image: p(12).images[0],
        price: p(12).price,
        size: "L",
        color: p(12).colors[1],
        quantity: 2,
      },
    ],
    shippingAddress: {
      fullName: "Rahul Sharma",
      address: "12 MG Road",
      city: "Bengaluru",
      postalCode: "560001",
      phone: "9876500002",
    },
    itemsPrice: 4097,
    shippingPrice: 0,
    totalPrice: 4097,
    status: "delivered",
    createdAt: "2025-12-02T12:30:00.000Z",
    updatedAt: "2025-12-06T09:00:00.000Z",
  },
  {
    _id: "665f4d5e6f7a8b9c0d1e2f02",
    user: {
      _id: "665f3c4d5e6f7a8b9c0d1e03",
      name: "Arjun Mehta",
      email: "arjun@example.com",
    },
    items: [
      {
        product: p(6)._id,
        name: p(6).name,
        image: p(6).images[0],
        price: p(6).price,
        size: "L",
        color: p(6).colors[0],
        quantity: 1,
      },
    ],
    shippingAddress: {
      fullName: "Arjun Mehta",
      address: "45 Park Street",
      city: "Kolkata",
      postalCode: "700016",
      phone: "9876500003",
    },
    itemsPrice: 1799,
    shippingPrice: 99,
    totalPrice: 1898,
    status: "shipped",
    createdAt: "2025-12-14T15:10:00.000Z",
    updatedAt: "2025-12-15T10:00:00.000Z",
  },
  {
    _id: "665f4d5e6f7a8b9c0d1e2f03",
    user: {
      _id: "665f3c4d5e6f7a8b9c0d1e02",
      name: "Rahul Sharma",
      email: "rahul@example.com",
    },
    items: [
      {
        product: p(9)._id,
        name: p(9).name,
        image: p(9).images[0],
        price: p(9).price,
        size: "XL",
        color: p(9).colors[0],
        quantity: 1,
      },
      {
        product: p(4)._id,
        name: p(4).name,
        image: p(4).images[0],
        price: p(4).price,
        size: "L",
        color: p(4).colors[0],
        quantity: 1,
      },
    ],
    shippingAddress: {
      fullName: "Rahul Sharma",
      address: "12 MG Road",
      city: "Bengaluru",
      postalCode: "560001",
      phone: "9876500002",
    },
    itemsPrice: 6998,
    shippingPrice: 0,
    totalPrice: 6998,
    status: "pending",
    createdAt: "2025-12-18T18:45:00.000Z",
    updatedAt: "2025-12-18T18:45:00.000Z",
  },
];
