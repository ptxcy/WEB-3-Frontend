import React, {useEffect, useState} from 'react';
import './DegreeCourseManagment.css';
import {useDispatch, useSelector} from "react-redux";
import {PageType, RootState} from "../../redux/store";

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
    const response = await fetch("https://backend/api/degreeCourses", {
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
    const response = await fetch(`https://backend/api/degreeCourses/${id}`, {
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
                            Name:
                            <input id="CreateDegreeCourseComponentEditName" type="text" value={newCourse.name}
                                   onChange={(e) => setNewCourse({...newCourse, name: e.target.value})}/>
                        </label>

                        <label>
                            Kurzname:
                            <input id="CreateDegreeCourseComponentEditShortName" type="text" value={newCourse.shortName}
                                   onChange={(e) => setNewCourse({...newCourse, shortName: e.target.value})}/>
                        </label>

                        <label>
                            Universität:
                            <input id="CreateDegreeCourseComponentEditUniversityName" type="text" value={newCourse.universityName}
                                   onChange={(e) => setNewCourse({...newCourse, universityName: e.target.value})}/>
                        </label>

                        <label>
                            Uni-Kurzname:
                            <input id="CreateDegreeCourseComponentEditUniversityShortName" type="text" value={newCourse.universityShortName}
                                   onChange={(e) => setNewCourse({...newCourse, universityShortName: e.target.value})}/>
                        </label>

                        <label>
                            Fachbereich:
                            <input id="CreateDegreeCourseComponentEditDepartmentName" type="text" value={newCourse.departmentName}
                                   onChange={(e) => setNewCourse({...newCourse, departmentName: e.target.value})}/>
                        </label>

                        <label>
                            Fachbereich-Kurzname:
                            <input id="CreateDegreeCourseComponentEditDepartmentShortName" type="text" value={newCourse.departmentShortName}
                                   onChange={(e) => setNewCourse({...newCourse, departmentShortName: e.target.value})}/>
                        </label>

                        <div className="modal-actions">
                            <button id="OpenDegreeCourseManagementPageListComponentButton" onClick={() => setCreateDialogOpen(false)}>Abbrechen</button>
                            <button id="CreateDegreeCourseComponentCreateDegreeCourseButton" onClick={async () => {
                                console.log("Neuer Kurs:", newCourse);
                                const response = await fetch(`https://backend/api/degreeCourses`, {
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
                                setNewCourse({
                                    name: "",
                                    shortName: "",
                                    universityName: "",
                                    universityShortName: "",
                                    departmentName: "",
                                    departmentShortName: ""
                                });
                                refreshCourses();
                            }}>Erstellen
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
                                const response = await fetch(`https://backend/api/degreeCourseApplications`, {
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
                            Name:
                            <input type="text" value={selectedCourse.name}
                                   onChange={(e) => setSelectedCourse({...selectedCourse, name: e.target.value})}/>
                        </label>

                        <label id="EditDegreeCourseComponentEditShortName">
                            Kurzname:
                            <input type="text" value={selectedCourse.shortName}
                                   onChange={(e) => setSelectedCourse({...selectedCourse, shortName: e.target.value})}/>
                        </label>

                        <label id="EditDegreeCourseComponentEditUniversityName">
                            Universität:
                            <input type="text" value={selectedCourse.universityName}
                                   onChange={(e) => setSelectedCourse({
                                       ...selectedCourse,
                                       universityName: e.target.value
                                   })}/>
                        </label>

                        <label id="EditDegreeCourseComponentEditUniversityShortName">
                            Uni-Kurzname:
                            <input type="text" value={selectedCourse.universityShortName}
                                   onChange={(e) => setSelectedCourse({
                                       ...selectedCourse,
                                       universityShortName: e.target.value
                                   })}/>
                        </label>

                        <label id="EditDegreeCourseComponentEditDepartmentName">
                            Fachbereich:
                            <input type="text" value={selectedCourse.departmentName}
                                   onChange={(e) => setSelectedCourse({
                                       ...selectedCourse,
                                       departmentName: e.target.value
                                   })}/>
                        </label>

                        <label id="EditDegreeCourseComponentEditDepartmentShortName">
                            Fachbereich-Kurzname:
                            <input type="text" value={selectedCourse.departmentShortName}
                                   onChange={(e) => setSelectedCourse({
                                       ...selectedCourse,
                                       departmentShortName: e.target.value
                                   })}/>
                        </label>

                        <div className="modal-actions">
                            <button id="OpenDegreeCourseManagementPageListComponentButton" onClick={() => setEditDialogOpen(false)}>Abbrechen</button>
                            <button id="EditDegreeCourseComponentSaveDegreeCourseButton" onClick={async () => {
                                console.log("Bearbeitetes Objekt:", selectedCourse);
                                const response = await fetch(`https://backend/api/degreeCourses/${selectedCourse?.id}`, {
                                    method: "PUT",
                                    headers: {
                                        "Content-Type": "application/json",
                                        "Authorization": "Bearer " + token,
                                    },
                                    body: JSON.stringify(selectedCourse)
                                })

                                if (response.status !== 200) {
                                    console.log("Updating Failed: {}", response);
                                }

                                setEditDialogOpen(false);
                                refreshCourses();
                            }}>Speichern
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DegreeCourseManagementPage;
