import {configureStore, createSlice, PayloadAction} from "@reduxjs/toolkit";

export enum PageType {
    LANDING_PAGE,
    START_PAGE,
    USER_MANAGEMENT_PAGE,
    DEGREE_COURSE_MANAGEMENT_PAGE,
    DEGREE_COURSE_APPLICATION_MANAGEMENT_PAGE,
}

interface RequestContext {
    pageType: PageType;
    username: string;
    password: string;
    isAdmin: boolean;
    token: string | null;
}

const initialState: RequestContext = {
    pageType: PageType.LANDING_PAGE,
    username: "",
    password: "",
    isAdmin: false,
    token: null,
};

const userContextSlice = createSlice({
    name: "userContext",
    initialState,
    reducers: {
        saveUserToken: (state, action: PayloadAction<string>) => {
            state.token = action.payload;
        },
        deleteUserToken: (state) => {
            state.token = null;
        },
        setPageType: (state, action: PayloadAction<PageType>) => {
            state.pageType = action.payload;
        },
        setReduxUsername: (state, action: PayloadAction<string>) => {
            state.username = action.payload;
        },
        setReduxPassword: (state, action: PayloadAction<string>) => {
            state.password = action.payload;
        },
        setAdminState: (state, action: PayloadAction<boolean>) => {
            state.isAdmin = action.payload;
        }
    },
});

export const {
    saveUserToken,
    deleteUserToken,
    setPageType,
    setReduxPassword,
    setReduxUsername,
    setAdminState,
} = userContextSlice.actions;

const store = configureStore({
    reducer: {
        userContext: userContextSlice.reducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
