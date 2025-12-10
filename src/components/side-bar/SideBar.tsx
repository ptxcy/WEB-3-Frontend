import React from "react";
import {useSelector} from "react-redux";
import LoginButton from "./buttons/log-in/LoginButton";
import {
    RootState,
} from "../../redux/store";
import LogoutButton from "./buttons/log-out/LogoutButton";
import UserManagementButton from "./buttons/user-manager/UserManagementButton";
import OpenStartPageButton from "./buttons/start-page/OpenStartPageButton";
import DegreeCourseManagementButton from "./buttons/degree-course/DegreeCourseManagementbutton";
import DegreeCourseApplicationManagementButton
    from "./buttons/degree-course-application/DegreeCourseApplicationManagementButton";
import "./SideBar.css"

function SideBar() {
    const token = useSelector((state: RootState) => state.userContext.token);
    return (
        <div className="sidebar">
            {
                token && (<LogoutButton/>)
            }
            {
                token && (<OpenStartPageButton/>)
            }
            {
                token && (<UserManagementButton/>)
            }
            {
                token && (<DegreeCourseManagementButton/>)
            }
            {
                token && (<DegreeCourseApplicationManagementButton/>)
            }
            {
                !token && (<div><LoginButton/></div>)
            }
        </div>
    );
}

export default SideBar;