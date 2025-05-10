const Sequelize = require("sequelize");
const Op = Sequelize.Op;

const models = require("../../models/index.js");

class MasterDataHelper {
  static filterMasterData() {
    return new Promise(async (resolve, reject) => {
      try {
        const [
          masterJobSpecialist,
          masterEducation,
          masterExperience,
          masterCompetenceTest,
          masterFreetestModul,
        ] = await Promise.all([
          models["master_job_specialists"].findAll({
            where: {
              status: "Active",
            },
            attributes: ["id", "job_specialist_name"],
            order: [["job_specialist_name", "asc"]],
          }),
          models["master_education"].findAll({
            where: {
              status: "Active",
            },
            attributes: ["id", "education_name"],
            order: [["education_name", "asc"]],
          }),
          [
            {
              id: "02",
              experience_name: "0 - 2 Tahun",
            },
            {
              id: "24",
              experience_name: "2 - 4 Tahun",
            },
            {
              id: "46",
              experience_name: "4 - 6 Tahun",
            },
            {
              id: "6",
              experience_name: "Lebih Dari 6 Tahun",
            },
          ],
          [
            {
              id: "060",
              experience_name: "0 - 60",
            },
            {
              id: "6675",
              experience_name: "66 - 75",
            },
            {
              id: "7685",
              experience_name: "76 - 85",
            },
            {
              id: "86100",
              experience_name: "86 - 100",
            },
          ],
          models["freetest_modul"].findAll({
            where: {
              job_specialist_id: { [Op.ne]: null },
            },
            include: [
              {
                model: models["pretest_modul_detail"],
                as: "data_detail_modul",
              },
            ],
          }),
        ]);

        return resolve({
          masterJobSpecialist: masterJobSpecialist,
          masterEducation: masterEducation,
          masterExperience: masterExperience,
          masterCompetenceTest: masterCompetenceTest,
          masterPretestModulParent: masterFreetestModul,
        });
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = MasterDataHelper;
