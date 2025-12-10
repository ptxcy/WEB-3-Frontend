import React from 'react';
import './StartPage.css';
import {useSelector} from "react-redux";
import {PageType, RootState} from "../../redux/store";

function StartPage() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const pagetype = useSelector((state: RootState) => state.userContext.pageType);
    if (token === null) return null;
    if (pagetype !== PageType.START_PAGE) return null;

    return (
        <div className="StartPage  content" id="StartPage">
            <h1>Starting Page</h1>
        </div>
    );
}

export default StartPage;
