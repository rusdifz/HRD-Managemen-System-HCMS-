class currencyConvertHelper {
    static converToIdr(data) {
        return new Promise(async (resolve, reject) => {
            try {
                return resolve(
                    new Intl.NumberFormat("id-ID", {
                        // style: "currency",
                        currency: "IDR"
                    }).format(data)
                );

                // resolve({ error: null, result: convert })
            } catch (error) {
                reject(error)
            }
        })
    }
}

module.exports = currencyConvertHelper