import React, { useEffect, useState } from "react";
import {
  Modal,
  Box,
  Typography,
  Grid,
  Button,
  IconButton,
} from "@mui/material";
import PageTitle from "./PageTitle";
import { getData, createStringDate, formatToUsdCurrency } from "../Utils/utils";
import useGetAccessToken from "../Hooks/useGetAccessToken";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import { openPdfFromBackend } from "../Utils/pdfApi";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 480,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  borderRadius: "10px",
  p: 4,
  overflowY: "auto",
};

const ViewPaymentModal = ({
  setViewPaymentModalOpen,
  open,
  data,
  getInvoices,
  resetSearch,
  setResetSearch,
}) => {
  const [payments, setPayments] = useState([]);
  const getAccessToken = useGetAccessToken();

  useEffect(() => {
    if (open) {
      getPayments();
    }
  }, [open]);

  const getPayments = async () => {
    const id = data.id.split(".")[0];

    try {
      const accessToken = await getAccessToken();
      const data = await getData(accessToken, `payments/${id}`);

      setPayments(data);
    } catch (e) {
      console.log(e);
    }
  };

  const deletePayment = async (payment) => {
    const id = payment.id;
    try {
      const accessToken = await getAccessToken();
      // The backend also deletes the PDF if no other payment is using it
      await axios.delete(`${process.env.REACT_APP_DB_SERVER}/payments/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      getPayments();
      setResetSearch(!resetSearch);
      getInvoices();
    } catch (e) {
      console.log(e);
    }
  };

  const handleDownloadClick = (id) => {
    openPdfFromBackend(getAccessToken, `payments/${id}/pdf`);
  };

  return (
    <>
      <Modal
        open={open}
        onClose={() => setViewPaymentModalOpen(false)}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <PageTitle>Payment Received</PageTitle>
          <Typography
            sx={{ mt: -2, p: 0, color: "#667085", fontSize: "0.9rem" }}
          >
            Invoice {data.id}
          </Typography>

          {payments.length > 0 ? (
            payments.map((payment, index) => (
              <Grid
                container
                sx={{ pt: 1, m: "auto", alignItems: "center" }}
                key={index}
              >
                <Grid item xs={7}>
                  <Typography sx={{ m: "0", p: 0 }}>
                    Received on {createStringDate(payment.paymentDate)}
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography sx={{ m: 0, p: 0 }}>
                    {formatToUsdCurrency(payment.amount)}
                  </Typography>
                </Grid>
                <Grid item xs={1} sx={{ textAlign: "left" }}>
                  <IconButton onClick={() => deletePayment(payment)}>
                    <DeleteIcon sx={{ fontSize: 20 }} />
                  </IconButton>
                </Grid>
                <Grid item xs={1} sx={{ textAlign: "right" }}>
                  <IconButton onClick={() => handleDownloadClick(payment.id)}>
                    <CloudDownloadIcon
                      sx={{ fontSize: 20 }}
                      color="secondary"
                    />
                  </IconButton>
                </Grid>
              </Grid>
            ))
          ) : (
            <div
              style={{
                marginTop: "10px",
                textAlign: "center",
              }}
            >
              <Typography>No payments</Typography>
            </div>
          )}
          <div
            style={{
              width: "100%",
              marginTop: "30px",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div style={{ width: "70%" }}>
              <Button
                onClick={() => setViewPaymentModalOpen(false)}
                variant="contained"
                style={{ width: "100%" }}
              >
                Close
              </Button>
            </div>
          </div>
        </Box>
      </Modal>
    </>
  );
};

export default ViewPaymentModal;
