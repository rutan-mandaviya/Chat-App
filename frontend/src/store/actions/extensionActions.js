import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";
import { updateBalance } from "../slices/authSlice";

export const fetchTeam = createAsyncThunk(
  "extensions/fetchTeam",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/extensions/my-team");
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch team",
      );
    }
  },
);

export const buyExtension = createAsyncThunk(
  "extensions/buy",
  async (extData, { dispatch, rejectWithValue }) => {
    try {
      const response = await api.post("/billing/purchase-extension", extData);

      dispatch(updateBalance(response.data.newBalance));

      dispatch(fetchTeam());

      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Purchase failed");
    }
  },
);
