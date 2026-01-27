import React, {useEffect, useState} from 'react';
import {useSelector, useDispatch} from "react-redux";
import {PageType, RootState, setPageType} from "../../redux/store";
import './UserManagementPage.css';
import {gunzip} from "node:zlib";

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

export interface IUser {
    username: string;
    isAdmin: boolean;
    password: string;
    firstName?: string;
    lastName?: string;
}

async function fetchAllUsers(token: string): Promise<IUser[] | undefined> {
    const response = await fetch(`${protocol}${host}/api/users`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
        },
    });

    if (!response.ok) {
        console.error(`Invalid HTTP Response: ${response.status} ${response.statusText}`);
        return;
    }

    const json = await response.json();

    const users: IUser[] = json.map((user: any) => ({
        username: user.userID,
        isAdmin: user.isAdministrator,
        password: user.password,
        firstName: user.firstName,
        lastName: user.lastName,
    }));

    return users;
}

function UserManagementPage() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const pagetype = useSelector((state: RootState) => state.userContext.pageType);
    const username = useSelector((state: RootState) => state.userContext.username);
    const isAdmin = useSelector((state: RootState) => state.userContext.isAdmin);
    const dispatch = useDispatch();
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<IUser | null>(null);
    const [allInfo, setAllInfo] = useState<IUser[] | null>(null);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [newUser, setNewUser] = useState<IUser>({
        username: '',
        password: '',
        firstName: '',
        lastName: '',
        isAdmin: false,
    });

    const fetchData = async () => {
        if (!token || !username) return;
        const all = await fetchAllUsers(token);
        setAllInfo(all ?? null);
    };

    useEffect(() => {
        if (isAdmin) {
            fetchData();
        }
    }, [token, username]);
    if (token === null || pagetype !== PageType.USER_MANAGEMENT_PAGE || !isAdmin) return null;

    const editUser = (user: IUser) => {
        setSelectedUser(user);
        setEditDialogOpen(true);
    };

    const deleteUser = async (user: IUser) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    return (
        <div id="UserManagementPage" className="UserManagementPage content">
            <div className="UserManagementPageNavbar">
                <h2>Nutzer Management</h2>
                <button id="UserManagementPageCreateUserButton" className="CreateUser"
                        onClick={() => setCreateDialogOpen(true)}>
                    <i className="bi bi-person-plus-fill"></i> Create User
                </button>
            </div>
            <div id="UserManagementPageListComponent" className="user-grid">
                {allInfo?.map((user) => (
                    <div id={`UserItem${user.username}`} key={`UserItem${user.username}`} className="user-card">
                        <div className="user-info">
                            <p id="UserID">{user.username}</p>
                            <p id="FirstName">{user.firstName?.trim() || "Unknown"}</p>
                            <p id="LastName">{user.lastName?.trim() || "Unknown"}</p>
                            <p><strong>Admin:</strong> <span>{user.isAdmin ? "Yes" : "No"}</span></p>
                        </div>
                        <div className="user-actions">
                            <button id={`UserItemEditButton${user.username}`} onClick={() => editUser(user)}>
                                Bearbeiten
                            </button>
                            <button id={`UserItemDeleteButton${user.username}`} onClick={() => deleteUser(user)}>
                                Löschen
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            {editDialogOpen && selectedUser && (
                <div id="UserManagementPageEditComponent" className="modal-overlay">
                    <div className="modal-content">
                        <h2>Benutzer bearbeiten</h2>
                        <input
                            id="EditUserComponentEditUserID"
                            type="text"
                            placeholder="Username"
                            value={selectedUser.username}
                            disabled
                        />
                        <input
                            id="EditUserComponentEditFirstName"
                            type="text"
                            placeholder="First Name"
                            value={selectedUser.firstName || ""}
                            onChange={(e) =>
                                setSelectedUser({...selectedUser, firstName: e.target.value})
                            }
                        />
                        <input
                            id="EditUserComponentEditLastName"
                            type="text"
                            placeholder="Last Name"
                            value={selectedUser.lastName || ""}
                            onChange={(e) =>
                                setSelectedUser({...selectedUser, lastName: e.target.value})
                            }
                        />
                        <input
                            id="EditUserComponentEditPassword"
                            type="password"
                            placeholder="Password"
                            value={selectedUser.password}
                            onChange={(e) =>
                                setSelectedUser({...selectedUser, password: e.target.value})
                            }
                        />
                        <label style={{display: "flex", alignItems: "center", gap: "8px"}}>
                            <input
                                id="EditUserComponentEditIsAdministrator"
                                type="checkbox"
                                checked={selectedUser.isAdmin}
                                onChange={(e) =>
                                    setSelectedUser({...selectedUser, isAdmin: e.target.checked})
                                }
                            />
                            Administrator
                        </label>

                        <div className="button-group">
                            <button id="OpenUserManagementPageListComponentButton"
                                    onClick={() => setEditDialogOpen(false)}>Cancel
                            </button>
                            <button
                                id="EditUserComponentSaveUserButton"
                                onClick={async () => {
                                    if (!token) return;
                                    const response = await fetch(`${protocol}${host}/api/users/${selectedUser?.username}`, {
                                        method: "PUT",
                                        headers: {
                                            "Content-Type": "application/json",
                                            "Authorization": "Bearer " + token,
                                        },
                                        body: JSON.stringify(selectedUser),
                                    });

                                    if (!response.ok) {
                                        console.error(`Invalid HTTP Response: ${response.status} ${response.statusText} Could not edit: `, username);
                                    }

                                    await fetchData();
                                    setEditDialogOpen(false);
                                }}
                            >
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {createDialogOpen && (
                <div id="UserManagementPageCreateComponent" className="modal-overlay">
                    <div className="modal-content">
                        <h2>Benutzer erstellen</h2>
                        <input
                            id="CreateUserComponentEditUserID"
                            type="text"
                            placeholder="Username"
                            value={newUser.username}
                            onChange={(e) => setNewUser({...newUser, username: e.target.value})}
                        />
                        <input
                            id="CreateUserComponentEditFirstName"
                            type="text"
                            placeholder="First Name"
                            value={newUser.firstName || ""}
                            onChange={(e) => setNewUser({...newUser, firstName: e.target.value})}
                        />
                        <input
                            id="CreateUserComponentEditLastName"
                            type="text"
                            placeholder="Last Name"
                            value={newUser.lastName || ""}
                            onChange={(e) => setNewUser({...newUser, lastName: e.target.value})}
                        />
                        <input
                            id="CreateUserComponentEditPassword"
                            type="password"
                            placeholder="Password"
                            value={newUser.password}
                            onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                        />
                        <label style={{display: "flex", alignItems: "center", gap: "8px"}}>
                            <input
                                id="CreateUserComponentEditIsAdministrator"
                                type="checkbox"
                                checked={newUser.isAdmin}
                                onChange={(e) => setNewUser({...newUser, isAdmin: e.target.checked})}
                            />
                            Administrator
                        </label>

                        <div className="button-group">
                            <button id="OpenUserManagementPageListComponentButton" onClick={() => setCreateDialogOpen(false)}>Cancel</button>
                            <button
                                id="CreateUserComponentCreateUserButton"
                                onClick={async () => {
                                    if (!token) return;

                                    if (!newUser.username.trim() || !newUser.password.trim()) {
                                        console.log("Username und Passwort dürfen nicht leer sein.");
                                        return;
                                    }

                                    const response = await fetch(`${protocol}${host}/api/users`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            "Authorization": "Bearer " + token,
                                        },
                                        body: JSON.stringify({
                                            userID: newUser.username,
                                            password: newUser.password,
                                            firstName: newUser.firstName,
                                            lastName: newUser.lastName,
                                            isAdministrator: newUser.isAdmin
                                        }),
                                    });

                                    if (!response.ok) {
                                        console.error(`Invalid HTTP Response: ${response.status} ${response.statusText} Could not create user`);
                                        return;
                                    }

                                    await fetchData();
                                    setCreateDialogOpen(false);
                                    setNewUser({
                                        username: '',
                                        password: '',
                                        firstName: '',
                                        lastName: '',
                                        isAdmin: false,
                                    });
                                }}
                            >
                                Create
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {deleteDialogOpen && selectedUser && (
                <div id={`DeleteDialogUser${selectedUser.username}`} className="modal-overlay">
                    <div className="modal-content">
                        <h2>Benutzer löschen</h2>
                        <p>
                            Möchten Sie den Benutzer <strong>{selectedUser.username}</strong> wirklich löschen?
                        </p>
                        <div className="button-group">
                            <button id="DeleteDialogCancelButton" onClick={() => setDeleteDialogOpen(false)}>
                                Cancel
                            </button>
                            <button
                                id="DeleteDialogConfirmButton"
                                onClick={async () => {
                                    if (!token || !selectedUser) return;

                                    const response = await fetch(`${protocol}${host}/api/users/${selectedUser.username}`, {
                                        method: "DELETE",
                                        headers: {
                                            "Content-Type": "application/json",
                                            Authorization: "Bearer " + token,
                                        },
                                    });

                                    if (!response.ok) {
                                        console.error(`Fehler beim Löschen: ${response.status} ${response.statusText}`);
                                    } else {
                                        await fetchData();
                                    }

                                    setDeleteDialogOpen(false);
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default UserManagementPage;
