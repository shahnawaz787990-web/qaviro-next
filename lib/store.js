// Your shop details. EDIT these before going live.
export const store = {
  name: "QAVIRO",
  whatsapp: "923454016630", // only for customer help and complaints
  phone: "03454016630",
  email: "shahnawaz787990@gmail.com",
  address: "Your shop address, City, Pakistan",
  adminEmail: "shahnawaz787990@gmail.com", // the account with this email is the admin (owner) account
  paymentWindowMinutes: 120, // how many minutes a customer has to pay before the order expires
  // Where customers send their money
  payments: {
        qrImage: "", // optional: save your bank's payment QR as public/images/payment-qr.png and write "/images/payment-qr.png" here
    easypaisa: { accountTitle: "Muhammad Shah Nawaz", number: "03454016630" },
    jazzcash: { accountTitle: "Muhammad Shah Nawaz", number: "03285616434" },
    bank: {
      bankName: "MCB Bank Limited",
      accountTitle: "Muhammad Shah Nawaz",
      accountNumber: "1637522241011080",
      iban: "", // copy your IBAN from the MCB app. Customers outside Pakistan need it
    },
  },
};