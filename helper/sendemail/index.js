require('dotenv').config()
const nodemailer = require('nodemailer')
const configEnv = process.env
class sendEmailHelper {
    static emailSend(data) {
        return new Promise(async (resolve, reject) => {
            try {
                const HTML_TEMPLATE = (text) => {
                    return `
                    <html lang="en">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <title>Template Email</title>
                        <style>
                            /* Gaya CSS Anda bisa ditempatkan di sini */
                            body {
                                font-family: Arial, sans-serif;
                                background-color: #317EC4;
                                margin: 0;
                                padding: 0;
                            }
                            .container {
                                max-width: 600px;
                                margin: 0 auto;
                                background-color: #ffffff;
                                padding: 20px;
                                border-radius: 5px;
                                box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
                            }
                            h1 {
                                color: #333;
                            }
                            p {
                                font-size: 16px;
                                line-height: 1.6;
                                color: #666;
                            }
                            .button {
                                display: inline-block;
                                padding: 10px 20px;
                                background-color: #317EC4 !important;
                                color: #259eae;
                                text-decoration: none;
                                border-radius: 4px;
                            }
                        </style>
                    </head>
                    <body>
                        <div>
                            <p>Selamat Bergabung ${text.name},<br>
                            Berikut kami kirimkan password untuk login di  portal Job Provider Product Digital <br>
                            Silahkan masuk dengan password : ${text.password}, pada button di bawah ini :
                         <br><br>
                         <a href="https://hcms-scala.ominddev.id/login" style="color:#FFFFFF" class="button">Login</a> <br><br>
                            Terima kasih.
                            </p> <br>
                          <p> Salam,<br>
                          Scala, Metra Net.</p>
                        </div>
                    </body>
                    </html>
                      `;

                }

                const transporter = nodemailer.createTransport({
                    service: "gmail",
                    host: "smtp.gmail.com",
                    port: 465,
                    secure: true,
                    auth: {
                        user: configEnv.email,
                        pass: configEnv.password,
                    },
                })

                const mailDetails = {
                    from: `Registrasi <${configEnv.email}>`, // sender address
                    to: data.email, // receiver email
                    subject: 'verification akun', // Subject line
                    html: HTML_TEMPLATE(data),
                }

                const send = await transporter.sendMail(mailDetails);
                if (send) {
                    resolve({ error: null, message: 'success' })
                }

            } catch (error) {
                reject(error)
            }
        })
    }
}
module.exports = sendEmailHelper