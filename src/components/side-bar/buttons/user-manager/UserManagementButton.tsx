import React from "react";
import {useDispatch, useSelector} from "react-redux";
import {PageType, RootState, setPageType} from "../../../../redux/store";

function UserManagementButton() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const isAdmin = useSelector((state: RootState) => state.userContext.isAdmin);
    const dispatch = useDispatch();
    if (token === null || !isAdmin) return null;

    function switchToUserManagementPage() {
        dispatch(setPageType(PageType.USER_MANAGEMENT_PAGE));
    }

    return (<div>
        {
            isAdmin && (
                <button onClick={switchToUserManagementPage} className="square-button" id="OpenUserManagementPageButton">
                    <i className="bi bi-people"/>
                </button>
            )
        }
    </div>);
}

export default UserManagementButton;