import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import extensionReducer from "./slices/extensionSlice";
import chatReducer from "./slices/chatSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,

    extensions: extensionReducer,
    chat: chatReducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;
