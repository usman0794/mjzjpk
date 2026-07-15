import { createSlice } from '@reduxjs/toolkit';
import getSidebarNavItems from '@/config/sidebar-nav-items';

const initialState = {
  menuVisible: false,
  navItems: getSidebarNavItems()
};

export const layoutSlice = createSlice({
  name: 'layout',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.menuVisible = !state.menuVisible;
    },
    setMenuVisible: (state, action) => {
      state.menuVisible = action.payload;
    }
  }
});

export const { toggleSidebar, setMenuVisible } = layoutSlice.actions;

export default layoutSlice.reducer;

