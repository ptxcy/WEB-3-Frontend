import React, {useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import {
    PageType,
    RootState,
    saveUserToken, setAdminState,
    setPageType,
    setReduxPassword,
    setReduxUsername
} from "../../../../redux/store";

const env = process.env.REACT_APP_ENVIRONMENT;
const host = {
    "prd": "pakl8536-backend.project.ris.bht-berlin.de:3000",
    "test": "backend",
    "local": "localhost"
}[env || "local"];

const protocol = {
    "prd": "http://",
    "test": "https://",
    "local": "http://"
}[env || "local"];

function LoginButton() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const pagetype = useSelector((state: RootState) => state.userContext.pageType);
    const isAdmin = useSelector((state: RootState) => state.userContext.isAdmin);
    const dispatch = useDispatch();

    const handleLoginClick = () => setIsDialogOpen(true);
    const handleCloseDialog = () => setIsDialogOpen(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleConfirmLogin = async () => {
        try {
            const response = await fetch(`${protocol}${host}/api/authenticate`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Basic " + btoa(username + ":" + password),
                },
            });

            if (!response.ok) {
                console.error(`Invalid HTTP Response: ${response.status} ${response.statusText}`);
                handleCloseDialog();
                return;
            }

            const responseToken = response.headers.get("Authorization")?.substring("Bearer ".length);
            if (!responseToken) {
                console.error("No Token in response");
                handleCloseDialog();
                return;
            }


            const info = await fetch(`${protocol}${host}/api/users/${username}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + responseToken,
                },
            });

            if(!info.ok) {
                console.error(`Invalid HTTP Response: ${response.status} ${response.statusText}`);
                handleCloseDialog();
                return;
            }

            if(!info.body){
                console.error(`Received no Body for further info!`);
                handleCloseDialog();
                return;
            }

            const jsonInfo = await info.json();
            dispatch(saveUserToken(responseToken));
            dispatch(setPageType(PageType.START_PAGE));
            dispatch(setReduxUsername(username));
            dispatch(setReduxPassword(password));
            if(jsonInfo.isAdministrator !== undefined) {
                dispatch(setAdminState(jsonInfo.isAdministrator));
            }
            handleCloseDialog();
        } catch (error) {
            console.error("Networkerror:", error);
            handleCloseDialog();
        }
    };

    return (<div>
        {!isDialogOpen && <button id="OpenLoginDialogButton" className="square-button" onClick={handleLoginClick}><i className="bi bi-box-arrow-in-right"/></button>}

        {isDialogOpen && (
            <div className="modal-overlay" id="LoginDialog" onClick={handleCloseDialog}>
                <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                    <h2>Login</h2>
                    <input
                        id="LoginDialogUserIDText"
                        type="text"
                        placeholder="Benutzername"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input
                        id="LoginDialogPasswordText"
                        type="password"
                        placeholder="Passwort"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <div className="button-group">
                        <button onClick={handleConfirmLogin} id="PerformLoginButton">Anmelden</button>
                        <button onClick={handleCloseDialog}>Abbrechen</button>
                    </div>
                </div>
            </div>
        )}
    </div>);
}

export default LoginButton;