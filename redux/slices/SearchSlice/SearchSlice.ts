import { getMixedFeed, searchUser, searchUserMention } from "@/redux/slices/SearchSlice/asyncThunk";
import { createSlice } from '@reduxjs/toolkit';
import { reducers } from './reducers';
import { IInitialState } from './types';

const initialState: IInitialState = {
  loading: false,
  error: null,
  searchResults:[],
  recPosts:[],
};

const SearchSlice = createSlice({
  name: 'search',
  initialState,
  reducers: reducers,
  extraReducers: (builder) => {
    builder
      .addCase(searchUser.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchUser.fulfilled, (state, action) => {
        // Handle different response structures
        state.searchResults = action.payload?.results || action.payload || [];
        state.loading = false;
      })
      .addCase(searchUser.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Search failed';
        state.loading = false;
      })
      .addCase(searchUserMention.pending, (state, action) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchUserMention.fulfilled, (state, action) => {
        // Handle different response structures
        state.searchResults = action.payload?.results || action.payload || [];
        state.loading = false;
      })
      .addCase(searchUserMention.rejected, (state, action) => {
        state.error = (action.payload as string) || 'Mention search failed';
        state.loading = false;
      })
      .addCase(getMixedFeed.pending, (state, action) => {
        state.error = null;
        // Only set loading to true if we don't have existing posts (initial load)
        if (state.recPosts.length === 0) {
          state.loading = true;
        }
      })
      .addCase(getMixedFeed.fulfilled, (state, action) => {
        // Append new posts to existing ones for pagination
        const newPosts = action.payload.results || [];
        state.recPosts = [...state.recPosts, ...newPosts];
        state.loading = false;
      })
      .addCase(getMixedFeed.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || 'Mixed feed failed';
      })

  },
});

export const {} = SearchSlice.actions;
export const selectSettingsError = (state: any) => state.searchReducer.error;
export const selectLoading = (state: any) => state.searchReducer.loading;
export const selectSearchResult = (state: any) =>
  state.searchReducer.searchResults;
export const selectRecPosts = (state: any) =>
  state.searchReducer.recPosts;



export default SearchSlice.reducer;
