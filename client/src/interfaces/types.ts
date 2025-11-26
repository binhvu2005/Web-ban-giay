export interface product{
    nameProduct: string,
    id: number,
    img: string,
    category:string,
    quantity: number,
    price: number
}
export interface Product{
    nameProduct: string,
    id: number,
    img: string,
    category:string,
    quantity: number,
    price: number
}
export interface User {
    id: number;
    img: string;
    nameAccount: string;
    email: string;
    phone: string;
    address: string;
    password: string;
    status: number;
    cart: any[];
    historyBuy: any[];
    lock: string;
  };
  export interface CartItem {
    idProduct: number;
    quantityBuy: number;
  }
  export interface Account {
    id: number;
    cart: CartItem[];
    historyBuy: any[];
    nameAccount: string;
    status: number;
    img: string;
  }


export interface Comment {
  idUser: number;
  comment: string;
  star: number;
  date: string;
}
export interface Order {
  id: string;
  idUser: string;
  address: string;
  phone: string;
  status: number;
  info: string;
}