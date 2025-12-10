import React from "react";
import {PageType, setPageType} from "../../../../redux/store";
import {useDispatch} from "react-redux";

function OpenStartPageButton() {
    const dispatch = useDispatch();

    return (<button id="OpenStartPageButton"  className="square-button" onClick={() => {
        dispatch(setPageType(PageType.START_PAGE))
    }}><i className="bi bi-house-door"/>
    </button>);
}

export default OpenStartPageButton;