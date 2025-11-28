import { useState, useRef, useEffect } from "react";
import LoadingBar from "react-top-loading-bar";
// import "../customCss/ManageOfficers.css";
import DataService from "../services/data.service";
import { toast } from "react-toastify";
import NotFound from "../images/no-data-found.jpeg";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

const OfficerTimeSheetFiles = () => {
    const ref = useRef();
    // If officerId is not in params, try getting it from localStorage (for officer panel)
    const { officerId: paramOfficerId } = useParams();
    const localOfficerId = JSON.parse(localStorage.getItem("userId"));
    const officerId = paramOfficerId || localOfficerId;

    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [officerName, setOfficerName] = useState("");
    const [selectedDate, setSelectedDate] = useState(null);

    const filteredFiles = files?.filter((file) => {
        if (!selectedDate) return true;
        return dayjs(file.createdAt).isSame(selectedDate, 'day');
    });

    useEffect(() => {
        document.title = "Officer TimeSheet Files || Officer Apps";
        window.scrollTo(0, 0);
        if (officerId) {
            getFiles();
        }
    }, [officerId]);

    const getFiles = () => {
        ref.current.continuousStart();
        setLoading(true);
        DataService.getTimeSheetFiles(officerId)
            .then((res) => {
                if (res?.data?.success) {
                    setFiles(res?.data?.data);
                    if (res?.data?.data?.length > 0) {
                        const firstFile = res.data.data[0];
                        // Adjust based on actual response structure if needed
                        // Assuming userId is populated or we use the logged in user's name
                        const user = JSON.parse(localStorage.getItem("user"));
                        setOfficerName(
                            `${user?.firstName} ${user?.lastName}`
                        );
                    }
                } else {
                    toast.error("Failed to fetch files");
                }
                ref.current.complete();
                setLoading(false);
            })
            .catch((error) => {
                toast.error("Failed to fetch files");
                console.error("Failed to fetch files", error);
                ref.current.complete();
                setLoading(false);
            });
    };

    return (
        <>
            <LoadingBar color="#084e8a" ref={ref} height={5} />
            <div className="officersSec px-3">
                <div className="row align-items-center mb-3 pt-4 px-2">
                    <div className="col-sm-6">
                        <h3 className="colorHeadThree mb-0">
                            TimeSheet Files {officerName ? `for ${officerName}` : ""}
                        </h3>
                    </div>
                    <div className="col-sm-6 mt-3 text-end">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="Filter by Date Submitted"
                                value={selectedDate}
                                onChange={(newValue) => setSelectedDate(newValue)}
                                format="MM-DD-YYYY"
                                slotProps={{ textField: { size: "small", sx: { width: 300, backgroundColor: "white" } } }}
                            />
                        </LocalizationProvider>
                    </div>
                </div>
                {filteredFiles?.length > 0 ? (
                    <div className="tableScroller">
                        <table className="table table-striped table-bordered">
                            <thead style={{ whiteSpace: "nowrap" }}>
                                <tr>
                                    <th scope="col">#</th>
                                    <th scope="col">Officer Name</th>
                                    <th scope="col">Date Submitted</th>
                                    <th scope="col" className="text-center">File</th>
                                </tr>
                            </thead>
                            <tbody style={{ whiteSpace: "nowrap" }}>
                                {filteredFiles?.slice()?.reverse()?.map((item, i) => (
                                    <tr key={i}>
                                        <td>
                                            <p className="tData">
                                                {i + 1}
                                            </p>
                                        </td>
                                        <td>
                                            <p className="tData">
                                                {officerName}
                                            </p>
                                        </td>
                                        <td>
                                            <p className="tData">
                                                {dayjs(item?.createdAt).format("MMM D, YYYY, h:mm:ss A")}
                                            </p>
                                        </td>
                                        <td className="text-center">
                                            <a
                                                href={item?.file}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-primary"
                                                style={{ backgroundColor: "#084e8a", color: "#ffffff", border: "none", padding: "5px 10px", borderRadius: "5px" }}
                                            >
                                                <span style={{ color: "#ffffff" }}>View PDF</span>
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    !loading && (
                        <div className="text-center mt-4">
                            <img src={NotFound} alt="noData" className="noData mb-2" />
                            <p className="m-0">No Files Found.</p>
                        </div>
                    )
                )}
            </div>
        </>
    );
};

export default OfficerTimeSheetFiles;
