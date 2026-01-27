import React, { useEffect, useState } from "react";
import "./DegreeCourseApplicationManagement.css";
import { useDispatch, useSelector } from "react-redux";
import { PageType, RootState } from "../../redux/store";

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

export interface IDegreeCourseApplication {
    id?: string;
    applicantUserID: string;
    degreeCourseID: string;
    targetPeriodYear: string;
    targetPeriodShortName: string;
    universityShortName: string;
}

async function fetchAllCourseApplications(token: string, isAdmin: boolean): Promise<IDegreeCourseApplication[] | undefined> {
    let apiPath = `${protocol}${host}/api/degreeCourseApplications`
    if(!isAdmin) {
        apiPath = `${protocol}${host}/api/degreeCourseApplications/myApplications`;
    }

    const response = await fetch(apiPath, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
        }
    });

    if (response.status !== 200) {
        console.error("Failed to fetch applications:", response);
        return;
    }

    const json = await response.json();

    const applications: IDegreeCourseApplication[] = json.map((application: any) => ({
        id: application.id,
        applicantUserID: application.applicantUserID,
        degreeCourseID: application.degreeCourseID,
        targetPeriodYear: application.targetPeriodYear,
        targetPeriodShortName: application.targetPeriodShortName,
        universityShortName: application.universityShortName,
    }));

    return applications;
}

async function deleteApplication(id: string, token: string) {
    const response = await fetch(`${protocol}${host}/api/degreeCourseApplications/${id}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
        }
    });

    if (response.status !== 204) {
        console.error("Löschen fehlgeschlagen:", response);
    }
}

function DegreeCourseApplicationManagementPage() {
    const token = useSelector((state: RootState) => state.userContext.token);
    const pagetype = useSelector((state: RootState) => state.userContext.pageType);
    const isAdmin = useSelector((state: RootState) => state.userContext.isAdmin);
    const dispatch = useDispatch();

    const [applications, setApplications] = useState<IDegreeCourseApplication[] | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [applicationToDelete, setApplicationToDelete] = useState<IDegreeCourseApplication | null>(null);

    const refreshApplications = () => {
        if (token) {
            fetchAllCourseApplications(token,isAdmin).then((data) => {
                setApplications(data || []);
            });
        }
    };

    useEffect(() => {
        refreshApplications();
    }, [token, pagetype]);

    const openDeleteDialog = (application: IDegreeCourseApplication) => {
        setApplicationToDelete(application);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = async () => {
        if (applicationToDelete?.id && token) {
            await deleteApplication(applicationToDelete.id, token);
            setDeleteDialogOpen(false);
            setApplicationToDelete(null);
            refreshApplications();
        }
    };

    const handleDelete = async (id: string | undefined) => {
        if (!id || !token) return;
        await deleteApplication(id, token);
        refreshApplications();
    };

    if (pagetype !== PageType.DEGREE_COURSE_APPLICATION_MANAGEMENT_PAGE || !token) return null;

    return (
        <div id="DegreeCourseApplicationManagementPage" className="content">
            <h2>Studiengang Kurs Bewerbungen</h2>
            <div id="DegreeCourseApplicationManagementPageListComponent" className="degree-course-grid">
                {applications?.map((app, index) => (
                    <div id={`DegreeCourseApplicationItem${app.id}`} key={`DegreeCourseApplicationItem${app.id}`} className="degree-course-card">
                        <div className="degree-course-info">
                            <p id="ApplicantUserID"><strong>Bewerber-ID:</strong> {app.applicantUserID}</p>
                            <p id="DegreeCourseName"><strong>Kurs-ID:</strong> {app.degreeCourseID}</p>
                            <p id="TargetPeriodYear"><strong>Zieljahr:</strong> {app.targetPeriodYear}</p>
                            <p id="TargetPeriodShortName"><strong>Semester:</strong> {app.targetPeriodShortName}</p>
                            <p id="UniversityShortName"><strong>Universität:</strong> {app.universityShortName}</p>
                        </div>
                        <div className="degree-course-actions">
                            <button onClick={() => openDeleteDialog(app)}>Löschen</button>
                        </div>
                    </div>
                ))}
            </div>
            {deleteDialogOpen && applicationToDelete && (
                <div id={`DeleteDialogDegreeCourseApplication${applicationToDelete.id}`} className="modal-overlay">
                    <div className="modal">
                        <h3>Bewerbung löschen</h3>
                        <p>Möchten Sie wirklich die Bewerbung von <strong>{applicationToDelete.applicantUserID}</strong> für Kurs <strong>{applicationToDelete.degreeCourseID}</strong> löschen?</p>
                        <div className="modal-actions">
                            <button id="DeleteDialogCancelButton" onClick={() => setDeleteDialogOpen(false)}>Abbrechen</button>
                            <button id="DeleteDialogConfirmButton" onClick={confirmDelete}>Löschen</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DegreeCourseApplicationManagementPage;
