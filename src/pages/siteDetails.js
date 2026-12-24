import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import clock from "../images/icon_clock.png";
import daily from "../images/Daily Activity.png";
import Field from "../images/field inspection.png";
import Incident from "../images/Incident Report.png";
import Checklist from "../images/Incident checklist.png";
import Maintenance from "../images/maintanance.png";
import Parking from "../images/parking violation.png";
import ParkingSearch from "../images/parking search.png";
import PassWrite from "../images/pass write.png";
import PassResd from "../images/pass read.png";
import Policy from "../images/poilcy manual.png";
import Orders from "../images/Orders.png";
import Temperature from "../images/temperature.png";
import TruckIn from "../images/truck checkin.png";
import Truckout from "../images/truck checkout.png";
import Vocation from "../images/vacation request.png";
import VocationReview from "../images/vacation review.png";
import VisitorIn from "../images/visitor checkin.png";
import VisitorOut from "../images/visitor-logout.png";
import logOut from "../images/logout.png";
import ClockPopUp from "../popup/clockPopUp";
import WorkOrderSignatureModal from "../popup/WorkOrderSignatureModal";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const SiteDetails = () => {
  const [clockPopUp, setClockPopUp] = useState(false);
  const [pendingWorkOrder, setPendingWorkOrder] = useState(null);
  const [showWorkOrderModal, setShowWorkOrderModal] = useState(false);
  const [isOrgOfficer, setIsOrgOfficer] = useState(() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem("user") || "{}")?.organizationId);
    } catch {
      return false;
    }
  });
  const params = useParams();
  const userId = JSON.parse(localStorage.getItem("userId"));

  useEffect(() => {
    document.title = "Site Details";
    getAllSites(userId);
    checkForWorkOrders();
  }, [params]);

  const checkForWorkOrders = () => {
    if (!userId) return;

    DataService.getOfficersById(userId)
      .then((res) => {
        const orgId = res.data?.data?.organizationId;
        setIsOrgOfficer(Boolean(orgId));
        if (orgId) {
          DataService.getWorkOrdersByOrgId(orgId)
            .then((woRes) => {
              const workOrder = woRes.data?.data || woRes.data;
              if (workOrder && workOrder._id) {
                DataService.checkWorkOrderSignature(workOrder._id)
                  .then((signRes) => {

                  })
                  .catch((err) => {
                    setPendingWorkOrder(workOrder);
                    setShowWorkOrderModal(true);
                  });
              }
            })
            .catch((err) => console.error("Error fetching work orders:", err));
        }
      })
      .catch((err) => console.error("Error fetching officer profile:", err));
  };

  const getAllSites = () => {
    DataService.getSites(userId)
      .then((response) => {
        if (response?.data?.success) {
          const sites = response.data.data;

          const currentSite = sites.find((site) => site._id === params.id);

          const data = {
            tCN: currentSite.clientId.companyName,
            testI: currentSite._id,
            tstN: currentSite.siteName,
          };

          localStorage.setItem("wTestI", JSON.stringify(data));
        } else {
          console.error(response.data.message);
        }
      })
      .catch((error) => {
        console.error("Error fetching officer data:", error);
        toast.error(
          error.response.data.message ||
          error.message ||
          "Failed to fetch site details",
        );
      });
  };

  const siteDetailsData = [
    { title: "Clock In / Out", image: clock },
    { title: "Tour Tracker", image: ParkingSearch, Link: "/tour-tracker" },
    {
      title: "Daily Activity Report",
      image: daily,
      Link: "/dailyactivity-report",
    },
    {
      title: "Site Memo",
      image: Orders,
      Link: "/dashboard/site-memo/" + params.id,
    },
    {
      title: "Site Memos",
      image: Orders,
      Link: "/dashboard/site-memos/" + params.id,
    },
    { title: "Field Inspection", image: Field, Link: "/field-inspection" },
    {
      title: "Incident Report",
      image: Incident,
      Link: "/incident-report",
    },
    {
      title: "Incident Checklist",
      image: Checklist,
      Link: "/incident-checklist",
    },
    {
      title: "Maintenance Report",
      image: Maintenance,
      Link: "/maintenance-request",
    },
    {
      title: "Hourly Report",
      image: daily,
      Link: "/hourly-report",
    },
    {
      title: "Parking Violation",
      image: Parking,
      Link: "/parking-violation",
    },
    {
      title: "Parking Violation Search",
      image: ParkingSearch,
      Link: "/parking-violation-search",
    },
    {
      title: "Pass On Log - Write",
      image: PassWrite,
      Link: "/pass-on-log",
    },
    {
      title: "Pass On Log - Read",
      image: PassResd,
      Link: "/pass-on-log-read",
    },
    { title: "Policy Manual", image: Policy, Link: "/policy-manual" },
    { title: "Post Orders", image: Orders, Link: "/post-orders" },
    {
      title: "Temperature Log",
      image: Temperature,
      Link: "/temperature-log",
    },
    {
      title: "Truck Check - In",
      image: TruckIn,
      Link: "/truck-log",
    },
    {
      title: "Truck Check - Out",
      image: Truckout,
      Link: "/truck-log-out",
    },
    {
      title: "Vacation Request",
      image: Vocation,
      Link: "/vacation-request",
    },
    {
      title: "Vacation Review",
      image: VocationReview,
      Link: "/vacation-request-review",
    },
    {
      title: "Visitor Check In",
      image: VisitorIn,
      Link: "/visitor-log",
    },
    {
      title: "Visitor Check Out",
      image: VisitorOut,
      Link: "/visitor-log-out",
    },
    { title: "Sign Out", image: logOut, Link: "#" },
  ];

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("token");
    localStorage.removeItem("wTestI");
    localStorage.removeItem("lastScan");
    window.location.href = "/";
  };

  const handleOptionClick = (title) => {
    if (title === "Sign Out") {
      logout();
    } else if (title === "Clock In / Out") {
      checkForWorkOrders();
    }
  };

  const orgAllowedSiteTitles = new Set([
    "Clock In / Out",
    "Tour Tracker",
    "Daily Activity Report",
    "Site Memo",
    "Site Memos",
    "Field Inspection",
    "Incident Report",
    "Incident Checklist",
    "Maintenance Report",
    "Hourly Report",
    "Parking Violation",
    "Parking Violation Search",
    "Pass On Log - Write",
    "Pass On Log - Read",
    "Policy Manual",
    "Post Orders",
    "Temperature Log",
    "Visitor Check In",
    "Visitor Check Out",
    "Sign Out",
  ]);

  const visibleSiteDetailsData = isOrgOfficer
    ? siteDetailsData.filter((item) => orgAllowedSiteTitles.has(item.title))
    : siteDetailsData;

  return (
    <div className="main-sec-site-details">
      {visibleSiteDetailsData.map((detail, index) => (
        <div
          className="site-details-list-sec"
          key={index}
          onClick={() => handleOptionClick(detail.title)}
        >
          {detail?.Link ? (
            <Link to={detail?.Link}>
              <div className="inner-sec-site-details-list">
                <h3>{detail.title}</h3>
                <img src={detail.image} alt={`${detail.title} icon`} />
              </div>
            </Link>
          ) : (
            <>
              <div
                className="inner-sec-site-details-list"
                onClick={() => {
                  setClockPopUp(true);
                  checkForWorkOrders();
                }}
              >
                <h3>{detail.title}</h3>
                <img src={detail.image} alt={`${detail.title} icon`} />
              </div>
              {clockPopUp && (
                <ClockPopUp popupClose={setClockPopUp} siteId={params?.id} />
              )}
            </>
          )}
        </div>
      ))}
      {showWorkOrderModal && pendingWorkOrder && (
        <WorkOrderSignatureModal
          workOrder={pendingWorkOrder}
          onClose={() => setShowWorkOrderModal(false)}
        />
      )}
    </div>
  );
};

export default SiteDetails;
