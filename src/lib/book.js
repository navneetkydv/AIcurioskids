//TODO : later move to database

export const BOOK_TITLE = "AI for Students";

export const BOOK_PRICE_INR = 470; 
export const BOOK_MRP_INR = 699; 
export const COD_FEE_INR = 30;
export const BOOK_SAVE_PERCENT = Math.round((1 - BOOK_PRICE_INR / BOOK_MRP_INR) * 100);
export const BOOK_OFFER_LABEL = "Launch offer"; 
export const formatOrderNo = (n) => `AIK-${n}`;

//for book/ai/page.js
