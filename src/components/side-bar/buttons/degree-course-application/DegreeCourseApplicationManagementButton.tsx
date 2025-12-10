import React from "react";
import {useDispatch, useSelector} from "react-redux";
import {PageType, RootState, setPageType} from "../../../../redux/store";

function DegreeCourseApplicationManagementButton() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const dispatch = useDispatch();
    if (token === null) return null;

    function switchToUserManagementPage() {
        dispatch(setPageType(PageType.DEGREE_COURSE_APPLICATION_MANAGEMENT_PAGE));
    }

    return (<div>
        <button id="OpenDegreeCourseApplicationManagementPageButton" className="square-button" onClick={switchToUserManagementPage}><i className="bi bi-file-text"/></button>
    </div>)
}

export default DegreeCourseApplicationManagementButton;