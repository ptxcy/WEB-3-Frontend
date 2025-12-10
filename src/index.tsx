import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import LandingPage from "./components/landing-page/LandingPage"
import reportWebVitals from './reportWebVitals';
import store from "./redux/store";
import {Provider} from "react-redux";
import StartPage from "./components/starting-page/StartPage";
import UserManagementPage from "./components/user-managment-page/UserManagementPage";
import DegreeCourseManagementPage from "./components/degree-course-management/DegreeCourseManagement";
import SideBar from "./components/side-bar/SideBar";
import DegreeCourseApplicationManagementPage
    from "./components/degree-course-application-management/DegreeCourseApplicationManagement";

const root = ReactDOM.createRoot(
    document.getElementById('root') as HTMLElement
);

root.render(
    <Provider store={store}>
        <div className="app-container">
            <SideBar/>
            <LandingPage/>
            <StartPage/>
            <UserManagementPage/>
            <DegreeCourseManagementPage/>
            <DegreeCourseApplicationManagementPage/>
        </div>
    </Provider>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
