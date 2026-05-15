import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/login", credentials);
      localStorage.setItem("token", response.data.access_token);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Login failed");
    }
  },
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/register", userData);
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Registration failed",
      );
    }
  },
);

export const getProfile = createAsyncThunk(
  "auth/getProfile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/auth/profile");
      return response.data;
    } catch (err) {
      localStorage.removeItem("token");
      return rejectWithValue("Session expired");
    }
  },
);

// NEW: Update profile
export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.patch("/auth/profile", data);
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Profile update failed",
      );
    }
  },
);

// NEW: Upload avatar
export const uploadAvatar = createAsyncThunk(
  "auth/uploadAvatar",
  async (file, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await api.post("/auth/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Avatar upload failed",
      );
    }
  },
);

// NEW: Get user profile by ID
export const getUserProfile = createAsyncThunk(
  "auth/getUserProfile",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/auth/profile/${userId}`);
      console.log("profile repsonse",response.data)
      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch user profile",
      );
    }
  },
);