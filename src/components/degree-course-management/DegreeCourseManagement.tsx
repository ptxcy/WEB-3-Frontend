import React, {useEffect, useState} from 'react';
import './DegreeCourseManagment.css';
import {useDispatch, useSelector} from "react-redux";
import {PageType, RootState} from "../../redux/store";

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

export interface IDegreeCourse {
    id?: string;
    name: string;
    shortName: string;
    universityName: string;
    universityShortName: string;
    departmentName: string;
    departmentShortName: string;
}

export interface IDegreeCourseApplication {
    id?: string;
    applicantUserID: string;
    degreeCourseID: string;
    targetPeriodYear: string;
    targetPeriodShortName: string;
}

async function fetchAllDegreeCourses(token: string): Promise<IDegreeCourse[] | undefined> {
    const response = await fetch(`${protocol}${host}/api/degreeCourses`, {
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

    const courses: IDegreeCourse[] = json.map((course: any) => ({
        id: course.id,
        name: course.name,
        shortName: course.shortName,
        universityName: course.universityName,
        universityShortName: course.universityShortName,
        departmentName: course.departmentName,
        departmentShortName: course.departmentShortName,
    }));

    return courses;
}

async function deleteDegreeCourse(id: string, token: any) {
    const response = await fetch(`${protocol}${host}/api/degreeCourses/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
        },
    })

    if (response.status != 204) {
        console.error(`Invalid HTTP Response: ${response.status} ${response.statusText}`);
        return;
    }
}

function DegreeCourseManagementPage() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const pagetype = useSelector((state: RootState) => state.userContext.pageType);
    const isAdmin = useSelector((state: RootState) => state.userContext.isAdmin);
    const username = useSelector((state: RootState) => state.userContext.username);

    const [createErrors, setCreateErrors] = useState<Partial<Record<keyof IDegreeCourse, string>>>({});
    const [editErrors, setEditErrors] = useState<Partial<Record<keyof IDegreeCourse, string>>>({});
    const [degreeCourses, setDegreeCourses] = useState<IDegreeCourse[] | null>(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<IDegreeCourse | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState<IDegreeCourse | null>(null);
    const [createApplicationDialogOpen, setCreateApplicationDialogOpen] = useState(false);
    const [applicationDraft, setApplicationDraft] = useState<IDegreeCourseApplication | null>(null);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [newCourse, setNewCourse] = useState<IDegreeCourse>({
        name: "",
        shortName: "",
        universityName: "",
        universityShortName: "",
        departmentName: "",
        departmentShortName: ""
    });

    const validateCreateCourse = (course: IDegreeCourse) => {
        const errors: Partial<Record<keyof IDegreeCourse, string>> = {};

        const required: Array<{ key: keyof IDegreeCourse; label: string }> = [
            { key: "name", label: "Name" },
            { key: "shortName", label: "Kurzname" },
            { key: "universityName", label: "Universität" },
            { key: "universityShortName", label: "Uni-Kurzname" },
            { key: "departmentName", label: "Fachbereich" },
            { key: "departmentShortName", label: "Fachbereich-Kurzname" },
        ];

        for (const { key, label } of required) {
            const value = (course[key] as unknown as string) ?? "";
            if (typeof value !== "string" || value.trim().length === 0) {
                errors[key] = `${label} darf nicht leer sein.`;
            }
        }

        setCreateErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const setCreateField = (key: keyof IDegreeCourse, value: string) => {
        setNewCourse((prev) => ({ ...prev, [key]: value }));
        setCreateErrors((prev) => {
            if (!prev[key]) return prev;
            const next = { ...prev };
            if (value.trim().length > 0) delete next[key];
            return next;
        });
    };

    const validateEditCourse = (course: IDegreeCourse) => {
        const errors: Partial<Record<keyof IDegreeCourse, string>> = {};

        const fields: Array<{ key: keyof IDegreeCourse; label: string }> = [
            { key: "name", label: "Name" },
            { key: "shortName", label: "Kurzname" },
            { key: "universityName", label: "Universität" },
            { key: "universityShortName", label: "Uni-Kurzname" },
            { key: "departmentName", label: "Fachbereich" },
            { key: "departmentShortName", label: "Fachbereich-Kurzname" },
        ];

        for (const { key, label } of fields) {
            const value = ((course[key] as unknown as string) ?? "").trim();
            if (value.length > 0 && value.length > 255) {
                errors[key] = `${label} darf maximal 255 Zeichen lang sein.`;
            }
        }

        setEditErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const setEditField = (key: keyof IDegreeCourse, value: string) => {
        setSelectedCourse((prev) => (prev ? ({ ...prev, [key]: value }) : prev));

        setEditErrors((prev) => {
            const next = { ...prev };
            const trimmed = value.trim();

            if (trimmed.length > 0 && trimmed.length > 255) {
                const labelMap: Record<string, string> = {
                    name: "Name",
                    shortName: "Kurzname",
                    universityName: "Universität",
                    universityShortName: "Uni-Kurzname",
                    departmentName: "Fachbereich",
                    departmentShortName: "Fachbereich-Kurzname",
                };
                next[key] = `${labelMap[String(key)] ?? String(key)} darf maximal 255 Zeichen lang sein.`;
            } else {
                delete next[key];
            }

            return next;
        });
    };

    const openDeleteDialog = (course: IDegreeCourse) => {
        setCourseToDelete(course);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (courseToDelete?.id) {
            await deleteDegreeCourse(courseToDelete.id, token);
            setDeleteDialogOpen(false);
            setCourseToDelete(null);
            refreshCourses();
        }
    };

    const openApplicationDialog = (course: IDegreeCourse) => {
        setApplicationDraft({
            applicantUserID: username,
            degreeCourseID: course.id || "",
            targetPeriodYear: "",
            targetPeriodShortName: ""
        });
        setCreateApplicationDialogOpen(true);
    };

    useEffect(() => {
        if (token) {
            fetchAllDegreeCourses(token).then(courses => {
                setDegreeCourses(courses || []);
            });
        }
    }, [token]);

    const refreshCourses = () => {
        if (token) {
            fetchAllDegreeCourses(token).then(courses => {
                setDegreeCourses(courses || []);
            });
        }
    };

    const handleEdit = (course: IDegreeCourse) => {
        setSelectedCourse(course);
        setEditErrors({});
        setEditDialogOpen(true);
    };

    if (token === null || pagetype !== PageType.DEGREE_COURSE_MANAGEMENT_PAGE) return null;

    return (
        <div id="DegreeCourseManagementPage" className="content">
            <div className="DegreeCourseManagementNavbar">
            <h2>Studiengang Kurs Management</h2>
            {isAdmin && (
                <button id="DegreeCourseManagementPageCreateDegreeCourseButton" className="CreateCourse" onClick={() => setCreateDialogOpen(true)}>
                    Neuen Kurs erstellen
                </button>
            ) }
            </div>
            <div id="DegreeCourseManagementPageListComponent" className="course-grid">
                {degreeCourses?.map((course) => (
                    <div id={`DegreeCourseItem${course.id}`} key={course.id} className="course-card">
                        <div className="course-info">
                            <p id="UniversityName">{course.name} ({course.shortName})</p>
                            <p id="Name"><strong>Universität:</strong> {course.universityName} ({course.universityShortName})</p>
                            <p id="DepartmentName"><strong>Fachbereich:</strong> {course.departmentName} ({course.departmentShortName})</p>
                        </div>
                        <div className="course-actions">
                            {isAdmin && (
                                <>
                                    <button id={`DegreeCourseItemEditButton${course.id}`} onClick={() => handleEdit(course)}>Bearbeiten</button>
                                    <button id={`DegreeCourseItemDeleteButton${course.id}`} onClick={() => openDeleteDialog(course)}>Löschen</button>
                                </>
                            )}
                            <button onClick={() => openApplicationDialog(course)}>Bewerbung erstellen</button>
                        </div>
                    </div>
                ))}
            </div>

            {createDialogOpen && (
                <div id="DegreeCourseManagementPageCreateComponent" className="modal-overlay">
                    <div className="modal">
                        <h3>Neuen Studiengang erstellen</h3>

                        <label>
                            {createErrors.name && <div className="field-error">{createErrors.name}</div>}
                            Name:
                            <input
                                id="CreateDegreeCourseComponentEditName"
                                className={createErrors.name ? "input-error" : ""}
                                type="text"
                                value={newCourse.name}
                                onChange={(e) => setCreateField("name", e.target.value)}
                            />
                        </label>

                        <label>
                            {createErrors.shortName && <div className="field-error">{createErrors.shortName}</div>}
                            Kurzname:
                            <input
                                id="CreateDegreeCourseComponentEditShortName"
                                className={createErrors.shortName ? "input-error" : ""}
                                type="text"
                                value={newCourse.shortName}
                                onChange={(e) => setCreateField("shortName", e.target.value)}
                            />
                        </label>

                        <label>
                            {createErrors.universityName && <div className="field-error">{createErrors.universityName}</div>}
                            Universität:
                            <input
                                id="CreateDegreeCourseComponentEditUniversityName"
                                className={createErrors.universityName ? "input-error" : ""}
                                type="text"
                                value={newCourse.universityName}
                                onChange={(e) => setCreateField("universityName", e.target.value)}
                            />
                        </label>

                        <label>
                            {createErrors.universityShortName && <div className="field-error">{createErrors.universityShortName}</div>}
                            Uni-Kurzname:
                            <input
                                id="CreateDegreeCourseComponentEditUniversityShortName"
                                className={createErrors.universityShortName ? "input-error" : ""}
                                type="text"
                                value={newCourse.universityShortName}
                                onChange={(e) => setCreateField("universityShortName", e.target.value)}
                            />
                        </label>

                        <label>
                            {createErrors.departmentName && <div className="field-error">{createErrors.departmentName}</div>}
                            Fachbereich:
                            <input
                                id="CreateDegreeCourseComponentEditDepartmentName"
                                className={createErrors.departmentName ? "input-error" : ""}
                                type="text"
                                value={newCourse.departmentName}
                                onChange={(e) => setCreateField("departmentName", e.target.value)}
                            />
                        </label>

                        <label>
                            {createErrors.departmentShortName && <div className="field-error">{createErrors.departmentShortName}</div>}
                            Fachbereich-Kurzname:
                            <input
                                id="CreateDegreeCourseComponentEditDepartmentShortName"
                                className={createErrors.departmentShortName ? "input-error" : ""}
                                type="text"
                                value={newCourse.departmentShortName}
                                onChange={(e) => setCreateField("departmentShortName", e.target.value)}
                            />
                        </label>

                        <div className="modal-actions">
                            <button
                                id="OpenDegreeCourseManagementPageListComponentButton"
                                onClick={() => {
                                    setCreateDialogOpen(false);
                                    setCreateErrors({});
                                }}
                            >
                                Abbrechen
                            </button>
                            <button
                                id="CreateDegreeCourseComponentCreateDegreeCourseButton"
                                onClick={async () => {
                                    const isValid = validateCreateCourse(newCourse);
                                    if (!isValid) return;

                                    console.log("Neuer Kurs:", newCourse);
                                    const response = await fetch(`${protocol}${host}/api/degreeCourses`, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            "Authorization": "Bearer " + token,
                                        },
                                        body: JSON.stringify(newCourse)
                                    });

                                    if (response.status !== 201) {
                                        console.error("Erstellen fehlgeschlagen:", response);
                                    }

                                    setCreateDialogOpen(false);
                                    setCreateErrors({});
                                    setNewCourse({
                                        name: "",
                                        shortName: "",
                                        universityName: "",
                                        universityShortName: "",
                                        departmentName: "",
                                        departmentShortName: ""
                                    });
                                    refreshCourses();
                                }}
                            >
                                Erstellen
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {deleteDialogOpen && courseToDelete && (
                <div id={`DeleteDialogDegreeCourse${courseToDelete.id}`} className="modal-overlay">
                    <div className="modal">
                        <h3>Kurs löschen</h3>
                        <p>Möchten Sie wirklich den Kurs <strong>{courseToDelete.name}</strong> löschen?</p>
                        <div className="modal-actions">
                            <button id={`DegreeCourseItemEditButton${courseToDelete.id}`} onClick={() => setDeleteDialogOpen(false)}>Abbrechen</button>
                            <button id={`DegreeCourseItemDeleteButton${courseToDelete.id}`} onClick={confirmDelete}>Löschen</button>
                        </div>
                    </div>
                </div>
            )}

            {createApplicationDialogOpen && applicationDraft && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Bewerbung erstellen</h3>

                        <label>
                            Bewerber-ID:
                            <input id="CreateDegreeCourseApplicationEditUserID"
                                type="text"
                                value={applicationDraft.applicantUserID}
                                onChange={(e) =>
                                    setApplicationDraft({
                                        ...applicationDraft,
                                        applicantUserID: e.target.value,
                                    })
                                }
                                readOnly={!isAdmin}
                            />
                        </label>

                        <label>
                            Kurs-ID:
                            <input type="text" value={applicationDraft.degreeCourseID}
                                   disabled/>
                        </label>

                        <label>
                            Zieljahr:
                            <input id="CreateDegreeCourseApplicationEditTargetPeriodYear" type="text" value={applicationDraft.targetPeriodYear}
                                   onChange={(e) => setApplicationDraft({
                                       ...applicationDraft,
                                       targetPeriodYear: e.target.value
                                   })}/>
                        </label>

                        <label>
                            Semester:
                            <select
                                id="CreateDegreeCourseApplicationEditTargetPeriodName"
                                name="targetPeriodShortName"
                                value={applicationDraft.targetPeriodShortName}
                                onChange={(e) =>
                                    setApplicationDraft({
                                        ...applicationDraft,
                                        targetPeriodShortName: e.target.value,
                                    })
                                }
                            >
                                <option value="">Bitte Semester auswählen</option>
                                <option value="WiSe">Wintersemester</option>
                                <option value="SoSe">Sommersemester</option>
                            </select>
                        </label>

                        <div className="modal-actions">
                            <button onClick={() => setCreateApplicationDialogOpen(false)}>Abbrechen</button>
                            <button onClick={async () => {
                                console.log("Bewerbung gesendet:", applicationDraft);
                                const response = await fetch(`${protocol}${host}/api/degreeCourseApplications`, {
                                    method: "POST",
                                    headers: {
                                        "Content-Type": "application/json",
                                        "Authorization": "Bearer " + token,
                                    },
                                    body: JSON.stringify(applicationDraft)
                                })

                                if (response.status !== 201) {
                                    console.log("Updating Failed: {}", JSON.stringify(response.body));
                                }
                                setCreateApplicationDialogOpen(false);
                            }}>Bewerbung senden
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editDialogOpen && selectedCourse && (
                <div id="DegreeCourseManagementPageEditComponent" className="modal-overlay">
                    <div className="modal">
                        <h3>Studiengang bearbeiten</h3>

                        <label id="EditDegreeCourseComponentEditName">
                            {editErrors.name && <div className="field-error">{editErrors.name}</div>}
                            Name:
                            <input
                                className={editErrors.name ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.name}
                                onChange={(e) => setEditField("name", e.target.value)}
                            />
                        </label>

                        <label id="EditDegreeCourseComponentEditShortName">
                            {editErrors.shortName && <div className="field-error">{editErrors.shortName}</div>}
                            Kurzname:
                            <input
                                className={editErrors.shortName ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.shortName}
                                onChange={(e) => setEditField("shortName", e.target.value)}
                            />
                        </label>

                        <label id="EditDegreeCourseComponentEditUniversityName">
                            {editErrors.universityName && <div className="field-error">{editErrors.universityName}</div>}
                            Universität:
                            <input
                                className={editErrors.universityName ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.universityName}
                                onChange={(e) => setEditField("universityName", e.target.value)}
                            />
                        </label>

                        <label id="EditDegreeCourseComponentEditUniversityShortName">
                            {editErrors.universityShortName && <div className="field-error">{editErrors.universityShortName}</div>}
                            Uni-Kurzname:
                            <input
                                className={editErrors.universityShortName ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.universityShortName}
                                onChange={(e) => setEditField("universityShortName", e.target.value)}
                            />
                        </label>

                        <label id="EditDegreeCourseComponentEditDepartmentName">
                            {editErrors.departmentName && <div className="field-error">{editErrors.departmentName}</div>}
                            Fachbereich:
                            <input
                                className={editErrors.departmentName ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.departmentName}
                                onChange={(e) => setEditField("departmentName", e.target.value)}
                            />
                        </label>

                        <label id="EditDegreeCourseComponentEditDepartmentShortName">
                            {editErrors.departmentShortName && <div className="field-error">{editErrors.departmentShortName}</div>}
                            Fachbereich-Kurzname:
                            <input
                                className={editErrors.departmentShortName ? "input-error" : ""}
                                type="text"
                                value={selectedCourse.departmentShortName}
                                onChange={(e) => setEditField("departmentShortName", e.target.value)}
                            />
                        </label>

                        <div className="modal-actions">
                            <button
                                id="OpenDegreeCourseManagementPageListComponentButton"
                                onClick={() => {
                                    setEditDialogOpen(false);
                                    setEditErrors({});
                                }}
                            >
                                Abbrechen
                            </button>
                            <button
                                id="EditDegreeCourseComponentSaveDegreeCourseButton"
                                onClick={async () => {
                                    if (!selectedCourse) return;

                                    const isValid = validateEditCourse(selectedCourse);
                                    if (!isValid) return;

                                    console.log("Bearbeitetes Objekt:", selectedCourse);
                                    const response = await fetch(`${protocol}${host}/api/degreeCourses/${selectedCourse?.id}`, {
                                        method: "PUT",
                                        headers: {
                                            "Content-Type": "application/json",
                                            "Authorization": "Bearer " + token,
                                        },
                                        body: JSON.stringify(selectedCourse)
                                    });

                                    if (response.status !== 200) {
                                        console.log("Updating Failed: {}", response);
                                    }

                                    setEditDialogOpen(false);
                                    setEditErrors({});
                                    refreshCourses();
                                }}
                            >
                                Speichern
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DegreeCourseManagementPage;
