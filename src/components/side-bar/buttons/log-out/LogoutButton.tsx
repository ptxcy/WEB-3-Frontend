import React from 'react';
import {deleteUserToken} from "../../../../redux/store";
import {useDispatch} from "react-redux";

function LogoutButton() {
    const dispatch = useDispatch();

    const handleLogOut = () => {
        dispatch(deleteUserToken());
    };

    return (<div>
        <button onClick={handleLogOut} className="square-button" id="LogoutButton"><i className="bi bi-box-arrow-in-left"/></button>
    </div>);
}

export default LogoutButton;