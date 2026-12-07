const nodemailer = require('nodemailer');

const sendOTP = async (email, otp) => {
  try {
    // Generate test SMTP service account from ethereal.email
    // Only needed if you don't have a real mail account for testing
    let transporter;
    
    if (process.env.EMAIL_USER && !process.env.EMAIL_USER.includes('ethereal') && process.env.EMAIL_USER !== 'your_ethereal_email@ethereal.email') {
      // Use real email service (e.g., Gmail)
      transporter = nodemailer.createTransport({
        service: 'gmail', // Using Gmail as default real service
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else if (process.env.EMAIL_USER && process.env.EMAIL_USER.includes('ethereal')) {
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
      });
    } else {
      // Create a test account dynamically if not provided
      let testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    let info = await transporter.sendMail({
      from: `"Secure Docs" <${process.env.EMAIL_USER || 'no-reply@securedocs.com'}>`,
      to: email,
      subject: "Your OTP for Secure Document Access",
      text: `Your OTP is: ${otp}. It is valid for 5 minutes.`,
      html: `<b>Your OTP is: ${otp}</b><br>It is valid for 5 minutes.`,
    });

    console.log("==========================================");
    console.log(`🔐 NEW OTP GENERATED: ${otp}`);
    console.log(`📧 SENT TO: ${email}`);
    if (transporter.options.host === 'smtp.ethereal.email') {
        console.log(`🔗 EMAIL PREVIEW: ${nodemailer.getTestMessageUrl(info)}`);
    } else {
        console.log(`✅ REAL EMAIL SUCCESSFULLY SENT!`);
    }
    console.log("==========================================");
    return true;
  } catch (error) {
    console.error("Error sending email: ", error);
    return false;
  }
};

module.exports = {
  sendOTP
};
