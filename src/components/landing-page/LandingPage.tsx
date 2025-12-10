import React from "react";
import "./LandingPage.css";
import {useSelector} from "react-redux";
import {RootState} from "../../redux/store";

function LandingPage() {
    const token = useSelector((state: RootState) => state.userContext.token);
    if (token !== null) return null;

    return (
        <div className="page-container content" id="LandingPage">
            <h1>Landing Page</h1>
        </div>
    );
}

export default LandingPage;
