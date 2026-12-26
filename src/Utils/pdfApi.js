import axios from "axios";

/**
 * Send a PDF and the details of its record to the backend in one request.
 * The backend saves the PDF in storage and the details in the database.
 * @param {string} accessToken
 * @param {string} method "put" or "post"
 * @param {string} endPoint e.g. invoices/123
 * @param {object} data details of the record
 * @param {Blob} pdf
 * @returns {object} response from the backend
 */
export const saveWithPdf = async (
  accessToken,
  method,
  endPoint,
  data,
  pdf
) => {
  const form = new FormData();
  form.append("data", JSON.stringify(data));
  form.append("pdf", pdf, "document.pdf");

  const response = await axios({
    method,
    url: `${process.env.REACT_APP_DB_SERVER}/${endPoint}`,
    data: form,
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data;
};

/**
 * Open a PDF in a new tab. The backend checks the login before sending it.
 * @param {function} getAccessToken
 * @param {string} endPoint e.g. invoices/123/pdf
 */
export const openPdfFromBackend = async (getAccessToken, endPoint) => {
  // Open the tab first. Browsers block tabs that are opened after a wait.
  const newTab = window.open("", "_blank");
  try {
    const accessToken = await getAccessToken();
    const response = await axios.get(
      `${process.env.REACT_APP_DB_SERVER}/${endPoint}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        responseType: "blob",
      }
    );
    const blobUrl = URL.createObjectURL(response.data);
    if (newTab) {
      newTab.location.href = blobUrl;
    } else {
      window.location.assign(blobUrl);
    }
    // Free the memory once the tab has had time to load the PDF
    setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
  } catch (e) {
    if (newTab) newTab.close();
    console.log(e);
    alert(
      e.response?.status === 404
        ? "This PDF could not be found."
        : "The PDF could not be opened. Please try again."
    );
  }
};
