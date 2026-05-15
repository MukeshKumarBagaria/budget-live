import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';

import counterReducer from './slices/counterSlice';
import processesReducer from './processes';

export const store = configureStore({
    reducer: {
        counter: counterReducer,
        processes: processesReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: false,
        }),
});

export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
