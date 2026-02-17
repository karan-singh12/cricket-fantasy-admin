import { createSlice } from "@reduxjs/toolkit";

const appSlice = createSlice({
  name: "app",
  initialState: {
    id: null,
    file_name: "",
  },
  reducers: {
    setApp(state, action) {
      state.id = action.payload.id;
      state.file_name = action.payload.file_name;
    },
    clearApp(state) {
      state.id = null;
      state.file_name = "";
    },
  },
});

export const { setApp, clearApp } = appSlice.actions;

export default appSlice.reducer;
