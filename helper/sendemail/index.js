require('dotenv').config()
const nodemailer = require('nodemailer')
const configEnv = process.env
const fs = require('fs');
const path = require('path');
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
                            <p>Halo ${text.name},
                            <p>Selamat datang di website Human Capital Management Scala.
                            <p>Kami senang bisa membantu Anda dalam pengelolaan bisnis Anda.<br>
                            <p>Akun kamu sudah berhasil dibuat dan berikut kami sampaikan beberapa informasi untuk kamu bisa Login dan menjelajahi fitur kami.<br>
                            <h1 style="font-size:16px !important">Email : ${text.email} </h1>
                            <h1 style="font-size:16px !important"> Password : ${text.password}</h1>
                       <p>Silahkan login ke website dengan klik tombol ini</p> <br>
                         <a href="https://hcms.productscala.online/login" style="color:#FFFFFF" class="button">Login</a> <br><br>

                        <p>Atau bisa juga dengan link sebagai berikut: <br>
                       <p> https://hcms.productscala.online/login <br>
                            <p>Terima kasih dan selamat menjelajah!<br>
                          <p> Go Digital, Go With us!<br>
                        </div>
                    </body>
                    </html>
                      `;

                }

                const transporter = nodemailer.createTransport({
                    host: "mail.productscala.online",
                    port: 465,
                    secure: true,
                    auth: {
                        user: configEnv.email,
                        pass: configEnv.password,
                    },
                })



                // const transporter = nodemailer.createTransport({
                //     host: "postal.scalaproduct.com",
                //     port: 25,
                //     secure: false,
                //     auth: {
                //         user: "admin@scalaproduct.com",
                //         pass: "9DMN4uW2FamwUr5GATRvHtKa",
                //     },
                // })

                // await transporter.verify(function (error, success) {
                //     if (error) {
                //         console.log(error);
                //     } else {
                //         console.log("Server is ready to take our messages");
                //     }
                // });



                const mailDetails = {
                    // from: `Registrasi <${configEnv.email}>`, // sender address
                    from: `Registrasi <${configEnv.email}>`, // sender address
                    to: data.email, // receiver email
                    subject: 'Selamat Datang di Situs Kami ', // Subject line
                    html: HTML_TEMPLATE(data),
                }

                const send = await transporter.sendMail(mailDetails)
                if (send) {
                    return resolve({ error: null, message: 'success' })
                } else {
                    return resolve({ error: true, message: 'error send email' })
                }

            } catch (error) {
                reject(error)
            }
        })
    }
    static emailPayslipSend(data) {
        return new Promise(async (resolve, reject) => {
            try {

                // const imgAssets = '../../public/assets/WhatsApp Image 2024-09-24 at 15.53.49.jpeg'
                const imgAssets = path.join(__dirname, `../../public/assets/WhatsApp Image 2024-09-24 at 15.53.49.jpeg`)
                const imageBase64 = fs.readFileSync(imgAssets).toString('base64');
                const HTML_TEMPLATE = (datas) => {
                    return `
                 <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Email Template</title>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            margin: 0;
                            padding: 0;
                            background-color: #f4f4f4;
                        }
                        .email-container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border: 1px solid #e0e0e0;
                            padding: 20px;
                            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            background-color: #dbeafe;
                            padding: 20px;
                            text-align: center;
                        }
                        .header h1 {
                            margin: 0;
                            font-size: 24px;
                            color: #000;
                        }
                        .message {
                            padding: 20px;
                            background-color: #f1f5f9;
                            border-radius: 8px;
                            margin-top: 20px;
                        }
                        .message p {
                            font-size: 16px;
                            line-height: 1.6;
                            margin: 0;
                        }
                        .cta-button {
                            display: inline-block;
                            margin-top: 20px;
                            padding: 10px 20px;
                            background-color: #f97316;
                            color: #ffffff;
                            text-align: center;
                            text-decoration: none;
                            border-radius: 4px;
                            font-size: 16px;
                        }
                        .footer {
                            margin-top: 20px;
                            text-align: center;
                            font-size: 12px;
                            color: #6b7280;
                        }
                        .footer a {
                            color: #1d4ed8;
                            text-decoration: none;
                        }
                        .illustration {
                            text-align: center;
                            margin-top: 20px;
                        }
                        .illustration img {
                            max-width: 100%;
                            height: auto;
                        }
                    </style>
                </head>
                <body>
                    <div class="email-container">
                        <!-- Header -->
                        <div class="header">
                            <h1>Admin Scala telah mengirimimu pesan:</h1>
                        </div>

                        <!-- Message Section -->
                        <div class="message">
                            <p><strong>"Semangat Pagi!</strong></p>
                            <p>Kami sampaikan bahwa pembayaran gaji bulan ini sudah diproses.<br>
                                Payslip (slip gaji) anda kini sudah tersedia di website dan dapat diunduh untuk keperluan anda.</p>
                            <p>Demikian hal ini kami sampaikan. Terima kasih."</p>
                        </div>

                        <!-- Illustration -->
                        <div class="illustration">
                         <img src="cid:illustrationImage" alt="Illustration">
                        </div>

                        <!-- Call to Action Button -->
                        <div class="cta-button-wrapper" style="text-align: center;">
                            <a target="_blank" href="${datas?.urlFile}" class="cta-button">Lihat Slip Gaji</a>
                        </div>

                        <!-- Footer -->
                        <div class="footer">
                            <p>This Message is automated | <a href="#">Unsubscribe</a></p>
                            <p>&copy; COPYRIGHT SCALA 2024</p>
                        </div>
                    </div>
                </body>
                </html>


                      `;

                }

                const transporter = nodemailer.createTransport({
                    host: "mail.productscala.online",
                    port: 465,
                    secure: true,
                    auth: {
                        user: configEnv.email,
                        pass: configEnv.password,
                    },
                })


                // gmail
                // const transporter = nodemailer.createTransport({
                //     service: "gmail",
                //     host: "smtp.gmail.com",
                //     port: 465,
                //     secure: true,
                //     auth: {
                //         user: configEnv.email,
                //         pass: configEnv.password,
                //     },
                // })

                const mailDetails = {
                    from: `HCMS Scala <${configEnv.email}>`, // sender address
                    to: data.email, // receiver email
                    subject: 'Admin Scala Mengirim Pesan ', // Subject line
                    html: HTML_TEMPLATE(data),
                    attachments: [{
                        filename: 'WhatsApp Image 2024-09-24 at 15.53.49.jpeg',
                        content: imageBase64,
                        encoding: 'base64',
                        cid: 'illustrationImage' // same as in the html img src
                    }]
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