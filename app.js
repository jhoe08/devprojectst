require('dotenv').config();

const express = require('express');
const { createServer } = require("node:http")
const { Server } = require('socket.io');
const path = require("path");
const { pathToFileURL } = require('url');
const connection = require("./admin/database/index");

const Employees = require("./admin/database/Employees");
const Transactions = require("./admin/database/Transactions");
const Activities = require("./admin/database/Activities");
const MarketScoping = require("./admin/database/MarketScoping");
const MarketScopingResults = require("./admin/database/MarketScopingResults");
const Notifications = require("./admin/database/Notifications");
const Suppliers = require("./admin/database/Suppliers");
const SupplierActivities = require("./admin/database/SupplierActivities");
const Remarks = require("./admin/database/Remarks");
const GuestTokens = require("./admin/database/GuestTokens");
const PurchaseOrders = require("./admin/database/PurchaseOrders");
const PurchaseOrderProducts = require("./admin/database/PurchaseOrderProducts");

const employeesService = new Employees(connection);
const transactionsService = new Transactions(connection);
const activitiesService = new Activities(connection);
const marketScopingService = new MarketScoping(connection);
const marketScopingResultsService = new MarketScopingResults(connection);
const notificationsService = new Notifications(connection);
const suppliersService = new Suppliers(connection);
const supplierActivitiesService = new SupplierActivities(connection);
const remarksService = new Remarks(connection);
const guestTokensService = new GuestTokens(connection);
const purchaseOrdersService = new PurchaseOrders(connection);
const purchaseOrderProductsService = new PurchaseOrderProducts(connection);


const misc = require("./admin/misc")
const utils = require("./admin/utils");
const { approveTransaction } = require('./services/approvalService');
const { syncAllFunds } = require('./services/googleSheetsService');

// const sharedJsonHelperPath = pathToFileURL(path.join(__dirname, 'assets/js/helpers/jsonHelper.js')).href;
// let sharedJsonHelper;
// async function getSharedJsonHelper() {
//   if (!sharedJsonHelper) {
//     sharedJsonHelper = await import(sharedJsonHelperPath);
//   }
//   return sharedJsonHelper;
// }
const moment = require('moment');
const bodyParser = require('body-parser');
const ejs = require('ejs')
const flash = require('connect-flash');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const { v4: uuidv4 } = require('uuid');

const {
  svp_v3: CONST_SVP,
  publicBidding2: CONST_PB,
  newResponsiblePersonAtStages: CONST_STAGES,
  MESSAGES: CONST_MESSAGES,
  MISC: CONST_MISC } = require('./admin/const')

// const currentStage = CONST_SVP[0].stage

// console.log({ _ALERT: CONST_MESSAGES[currentStage].initial.text })

// const logger = require('./utils/logger');

const sessionStore = new MySQLStore({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE
}); // asdasd


const bcrypt = require('bcrypt')
const cron = require('node-cron');
const multer = require('multer');
const fs = require('fs');
const nodemailer = require('nodemailer');

const _express = require('./admin/express');
const _cronjobs = require('./admin/cron')

const { errorHandler, asyncHandler } = require('./admin/errorHandler');
const { sanitizeInputMiddleware } = require('./admin/inputValidation');
const { hashPassword, verifyPassword } = require('./admin/passwordService');

const jwt = require('jsonwebtoken');


// Using bcrypt for password operations - see createPasswordHash() for hashing new passwords
const { hashPasswordUtils, authenticateUserUtils, peso, isValidJSON, statusText, addLeadingZeros, findDivisionBySection, toCapitalize, isActive } = utils

const _preDefaultData = {
  blood_type: ['N/A', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'],
  civil_status: ['Single', 'Married', 'Widowed', 'Separated', 'Other\'s'],
  citizenship: ['Filipino', 'Other\'s'],
  gender: ['N/A', 'Male', 'Female', 'Other\'s'],
  appointments: [
    {
      type: "Permanent",
      description: "A permanent appointment provides job security and stability, typically granted after a competitive selection process. Requires civil service eligibility.",
      benefits: "Includes tenure security, eligibility for promotion, and various benefits and allowances.",
      requirements: "Must have passed civil service examinations or have other required qualifications."
    },
    {
      type: "Temporary",
      description: "Issued for a limited period to address immediate needs or fill in for regular employees who are absent. Does not offer the same level of job security as permanent appointments.",
      benefits: "Limited benefits compared to permanent positions.",
      requirements: "Less stringent than permanent appointments, but must meet basic qualifications and competencies."
    },
    {
      type: "Casual",
      description: "Used for short-term employment to address specific needs or projects. Typically for positions that do not require regular, long-term staffing.",
      benefits: "Minimal benefits and less job security.",
      requirements: "Often does not require civil service eligibility; qualifications may be less stringent."
    },
    {
      type: "Contractual",
      description: "Used for specific projects or time-bound tasks based on a contract that outlines the terms of employment, including duration, duties, and compensation.",
      benefits: "Benefits and security are determined by contract terms, often with limited benefits compared to permanent positions.",
      requirements: "Must fulfill contract terms and may vary depending on the project or task."
    },
    {
      type: "Exempt",
      description: "Positions exempt from certain civil service regulations or examinations due to the specialized nature of the work or the level of the position.",
      benefits: "Varies depending on the position; can include higher compensation but potentially less job security.",
      requirements: "Specific to the position, involving specialized skills or qualifications not covered by standard civil service rules."
    },
    {
      type: "Job Order (JO)",
      description: "Employs individuals on a 'per-job' or 'per-task' basis, often for routine or support functions. Employment is typically short-term or based on specific needs.",
      benefits: "Usually minimal benefits and compensation based on completed jobs or tasks.",
      requirements: "Qualifications are outlined in the job order itself; often does not require civil service eligibility."
    },
    {
      type: "Contract of Service (COS)",
      description: "Engages individuals to perform specific tasks or projects under a defined contract. Often used for specialized, temporary, or project-based roles.",
      benefits: "Compensation and benefits are specified in the contract, typically with fewer benefits compared to permanent positions.",
      requirements: "Specific to the tasks or projects and may not require civil service eligibility."
    }
  ]
}

// const miscellaneous = {
//   classification: ['', 'Catering Services','Consumables','Food & Accommodation','Freight & Handling','Goods','Infrastructure','Machineries & Equipment','Motor Vehicle','Repair & Maintenance','Services(JO/COS)','Training','Training & Representation', 'Others'],
//   banner_program: ['', 'Corn','GASS','HVCDP','Livestock','NUPAP','Organic','Rice','SAAD','STO', 'Others'],
//   bac_unit : ['', 'BAC 1', 'BAC 2', 'Others'],
//   divisions: ['', "ADMIN", "AMAD", "FOD", "ILD", "ICT", "PMED", "RAED", "REGULATORY", "RESEARCH","Others"],
//   abbrev: [
//     {
//       "ADMIN": "Administrative and Finance Division",
//       "AMAD": "Agribusiness and Marketing Assistance Division",
//       "FOD": "Field Operations Division",
//       "ILD": "Integrated Laboratory Division",
//       "ICT": "Information and Communications Technology",
//       "PMED": "Planning, Monitoring and Evaluation Division",
//       "RAED": "Regional Agricultural Engineering Division",
//       "REG": "Regulartory Division",
//       "RES": "Research Division"
//     }
//   ]
// }

const purchaseRequestStatuses = [
  "Draft",               // The PR is being created but not yet submitted.
  "Submitted",           // The PR has been submitted for approval.
  "Under Review",        // The PR is under review by approvers.
  "Approved",            // The PR has been approved and is ready for procurement.
  "Rejected",            // The PR has been rejected by the reviewer or approver.
  "Ordered",             // The items from the PR have been ordered.
  "Received",            // The items requested in the PR have been received.
  "Invoiced",            // The PR has been invoiced and is in payment processing.
  "Paid",                // The PR items have been paid for.
  "Closed",              // The PR has been fully processed and is closed.
  "Canceled",            // The PR was canceled and no further actions are required.
  "Pending",             // The PR is pending and requires further action.
  "Partially Received",  // Some items from the PR are received, others are pending.
  "Backordered"          // The PR items are on backorder and will arrive later.
];



// =========================
// Permissions Configuration
// =========================
const permissions = {
  can: ["create", "read", "update", "delete"],
  roles: [
    {
      role: "Admin",
      permissions: { create: true, read: true, update: true, delete: true }
    },
    {
      role: "Editor",
      permissions: { create: true, read: true, update: true, delete: false }
    },
    {
      role: "Viewer",
      permissions: { create: false, read: true, update: false, delete: false }
    },
    {
      role: "Contributor",
      permissions: { create: true, read: true, update: false, delete: false }
    },
    {
      role: "Moderator",
      permissions: { create: false, read: true, update: true, delete: true }
    },
    {
      role: "Manager",
      permissions: { create: false, read: true, update: true, delete: true }
    },
    {
      role: "Support",
      permissions: { create: false, read: true, update: true, delete: false }
    }
  ]
};


const department = {
  directors: {
    ORED: {
      stands: "Office of the Regional Executive Director",
      email: "",
      admin: "",
      responsible: { employeeid: 700001, name: "Dir. Angel C. Enriquez, CESO III" },
      acting: "",
    },
    RTDs: {
      RTDRR: {
        stands: "Regional Technical Director for Research and Regulations ",
        email: "",
        admin: "",
        responsible: { employeeid: 700501, name: "Wilberto O. Castillo" },
        acting: "",
      },
      RTDO: {
        stands: "Regional Technical Director for Operations",
        email: "",
        admin: "",
        responsible: { employeeid: 700500, name: "Engr. Cirilo N. Namoc" },
        acting: "",
      }
    },
  },
  divisions: {
    "ADMIN": {
      stands: "Administrative and Finance Division",
      email: "",
      admin: "",
      responsible: { employeeid: 72001, name: "Melquiades B. Ibarra, Ph.D" },
      acting: "",
      sections: {
        HRMS: {
          stands: "Human Resource Management Section",
          email: "",
          admin: "",
          responsible: { employeeid: 72002, name: "Maria Isabel A. Martinez" },
          acting: "",
        },
        GS: {
          stands: "General Services Section",
          email: "",
          admin: "",
          responsible: { employeeid: 72003, name: "Anecita A. Sespeñe" },
          acting: "",
        },
        PROCUREMENT: {
          stands: "Procurement Section",
          email: "",
          admin: "",
          responsible: { employeeid: 74011, name: "Admin PS" },
          acting: "",
        },
        ACCOUNTING: {
          stands: "Accounting Section",
          email: "",
          admin: "",
          responsible: { employeeid: 72004, name: "Mark Rey T. Paguray" },
          acting: "",
        },
        INFORMATION: {
          stands: "Information Section",
          email: "",
          admin: "",
          responsible: { employeeid: "114", name: "Cheryl M. Dela Victoria" },
          acting: "",
        },
        BUDGET: {
          stands: "Budget Section",
          email: "",
          admin: "",
          responsible: { employeeid: 72006, name: "Rosalie S. Gallego" },
          acting: "",
        }
      }
    },
    "ACEDD": {
      stands: "Agricultural Competitiveness and Extension Division",
      email: "",
      admin: "",
      responsible: { employeeid: 1028, name: "Charlene Jagna" },
      acting: "",
      sections: {
        SPPS: {
          stands: "Sectoral Planning and Policy Section",
        }
      }
    },
    "ICTD": {
      stands: "Information and Communications Technology Division",
      email: "",
      admin: "",
      responsible: { employeeid: 1038, name: "Annearth V. Maribojoc", position: "Information System Analyst II" },
      acting: "",
      sections: {
        IPPTS: {
          stands: "ICT Planning, Policy, and Training Section",
          email: "",
          admin: "",
          responsible: { employeeid: "115", name: "Jenie F. Evardo" },
        },
        GEOSEC: {
          stands: "Geoinformatics Section",
          email: "",
          admin: "",
          responsible: { employeeid: "116", name: "Julius M. Galvan" },
        },
        NMTSS: {
          stands: "Network Management and Technical Support Section",
          email: "lemoref@gmail.com",
          admin: "",
          responsible: { employeeid: "117", name: "Feromel Magalso" },
          acting: { employeeid: "118", name: "Ian Roy Butron" },
        },
        DPCS: {
          stands: "Data Privacy and Cybersecurity Section",
          email: "",
          admin: "",
          responsible: { employeeid: "119", name: "Maricel D. Bautista" },
        },
        SDS: {
          stands: "Systems Development Section",
          email: "red.mrjhon8@gmail.com",
          admin: "",
          responsible: { employeeid: "984", name: "Wrongrammer" },
          acting: "",
        },
        DMS: {
          stands: "Database Management Section",
          email: "",
          admin: "",
          responsible: { employeeid: "117", name: "Feromel Magalso" },
          acting: { employeeid: "118", name: "Ian Roy Butron" },
        }
      }
    },
    "PMED": {
      stands: "Planning, Monitoring and Evaluation Division",
      "email": "",
      "admin": "",
      responsible: { employeeid: 1037, name: "Elvin J. Milleza" },
      acting: "",
      sections: {
        PPS: {
          stands: "Planning and Programming Section",
          email: "",
          admin: "",
        },
        PDS: {
          stands: "Project Development Section",
          email: "",
          admin: "",
        },
        MES: {
          stands: "Monitoring and Evaluation Section",
          email: "",
          admin: "",
        },
      }
    },
    "REGULATORY": {
      stands: "Regulartory Division",
      "email": "",
      "admin": "",
      responsible: { employeeid: 75001, name: "Mayolyn T. Majaducon" },
      sections: {
        RLICASS: {
          stands: "Registration/Licensing/Inspection Certification/Accreditation Service Section",
          email: "",
          admin: "",
          responsible: { employeeid: 75002, name: "Jenie F. Evardo" },
        },
        QCIS: {
          stands: "Quality Control and Inspection Section",
          email: "",
          admin: "",
          responsible: { employeeid: 75003, name: "Maria L. Dela Cruz" },
        },
        PPADMSEWS: {
          stands: "Plant Pest and Animal Disease Monitoring Surveillance and Early Warning Section",
          email: "",
          admin: "",
          responsible: { employeeid: 75004, name: "Antonio M. Santos" },
        },
      }
    },
    "RESEARCH": {
      stands: "Research Division",
      "email": "",
      "admin": "",
      responsible: { employeeid: 74002, name: "Grace Len C. Dagala" },
      acting: { employeeid: 76002, name: "Fabio G. Enriquez" },
      sections: {
        TPCS: {
          stands: "Technology Packaging and Commercialization Section",
          email: "",
          admin: "",
        },
        SRDC: {
          stands: "Siquijor Research Development Center",
          email: "",
          admin: "",
        },
        SWRDC: {
          stands: "Soil Water Research and Development Center",
          email: "",
          admin: "",
        },
        SCFRDSS: {
          stands: "Southern Cebu Farming System R&D Satellite Station",
          email: "",
          admin: "",
        },
        CRDC: {
          stands: "Carmen Research and Development Center",
          email: "",
          admin: "",
        },
        BES: {
          stands: "Bohol Experiment Station",
          email: "",
          admin: "",
        },
        CES: {
          stands: "Cebu Experiment Station",
          email: "",
          admin: "",
        },
        USF: {
          stands: "Ubay Stock Farm",
          email: "",
          admin: "",
        },
        BAPC: {
          stands: "Bohol Agricultural Promotion Center",
          email: "",
          admin: "",
        },
        NORDC: {
          stands: "Negros Oriental Research and Development Center",
          email: "",
          admin: "",
        },
      }
    },
    "ILD": {
      stands: "Integrated Laboratory Division",
      email: "",
      admin: "",
      responsible: { employeeid: 74003, name: "Norma B. Repol" },
      sections: {
        SOILS: {
          stands: "Regional Soils Laboratory",
          email: "",
          admin: "",
        },
        RADDL: {
          stands: "Regional Animal Disease Diagnostic Laboratory",
          email: "",
          admin: "",
        },
        RCPC: {
          stands: "Regional Crop Protection Center",
          email: "",
          admin: "",
        },
        FCAL: {
          stands: "Feed Chemical Analysis Laboratory",
          email: "",
          admin: "",
        },
        RVPL: {
          stands: "Regional Vaccine Production Laboratory",
          email: "",
          admin: "",
          responsible: { employeeid: "180", name: "Ethan Turner" },
        }
      }
    },
    "AMAD": {
      stands: "Agribusiness and Marketing Assistance Division",
      email: "report@amad7.gov.ph",
      admin: "",
      responsible: { employeeid: "70010", name: "Lorelei B. Acha" },
      sections: {
        AGRIBUSINESS: {
          stands: "AgriBusiness Promotion Section",
          email: "agribusiness@amad7.gov.ph",
          admin: "",
          responsible: { employeeid: "70011", name: "Ligaya A. Ebarita" },
        },
        MARKET: {
          stands: "Market Development Section",
          email: "",
          admin: "",
          responsible: { employeeid: "180", name: "Jenie F. Evardo" },
        },
        SUPPORT: {
          stands: "AgriBusiness Industry Support Section",
          email: "",
          admin: "",
          responsible: { employeeid: "180", name: "Ana Delza S. Barimbao" },
        }
      }
    },
    "FOD": {
      stands: "Field Operations Division",
      email: "",
      responsible: { employeeid: 74005, name: "Gerry S. Avila", position: "Field Operations Head" },
      admin: "",
      sections: {
        RICE: {
          stands: "Rice Program",
          email: "",
          responsible: { employeeid: 74006, name: "Epifanio P. Qaudicos", position: "Regional Rice Program, Focal Person" },
          admin: "",
        },
        LIVESTOCK: {
          stands: "Livestock Program",
          email: "",
          responsible: { employeeid: 1049, name: "Zeam Voltaire E. Ampere" },
          admin: "",
        },
        CORN: {
          stands: "Corn Program",
          email: "",
          responsible: { employeeid: 74007, name: "Roy Manzano" },
          admin: "",
        },
        HVCDP: {
          stands: "High Value-Crops Development Program",
          email: "",
          responsible: { employeeid: 77002, name: "John Dennes R. Manunulo" },
          admin: "",
        },
        OAP: {
          stands: "Organic Agriculture Program",
          email: "",
          responsible: { employeeid: 77003, name: "Mae E. Montecillo" },
          admin: "",
        },
        NUPAP: {
          stands: "National Urban and Peri-Urban Agriculture Program",
          email: "",
          responsible: { employeeid: 77004, name: "Prescilla D. Soriano" },
          admin: "",
        },
        PATCOCEBU: {
          stands: "Patco-Cebu",
          email: "",
          responsible: "",
          responsible: { employeeid: "180", name: "Marina C. Viniegas" },
          admin: "",
        },
        PATCOBOHOL: {
          stands: "Patco-BOHOL",
          email: "",
          responsible: { employeeid: "180", name: "Roman M. Dabalos" },
          admin: "",
        },
        PATCONEGROSOR: {
          stands: "Patco-Negros Oriental",
          email: "",
          responsible: { employeeid: "180", name: "Alejandro Rafal" },
          admin: "",
        },
        PATCOSIQUIJOR: {
          stands: "Patco-Siquijor",
          email: "",
          responsible: { employeeid: "180", name: "Agnes M. Cafe" },
          admin: "",
        },
        SAAD: {
          stands: "Special Area of Agriculture Development",
          email: "",
          responsible: { employeeid: "180", name: "Liezl S. Pagaran" },
          admin: "",
        },
        IDS: {
          stands: "Institutional Development Services",
          email: "",
          responsible: "",
          admin: "",
          responsible: { employeeid: "180", name: "Leonela G. Gocho" },
        },
      }
    },
    "RAED": {
      stands: "Regional Agricultural Engineering Division",
      "email": "",
      "admin": "",
      responsible: { employeeid: "180", name: "Edna N. Yu" },
      admin: "",
      sections: {
        EPDSS: {
          stands: "Engineering Plans, Design and Specifications Section",
          email: "",
          responsible: { employeeid: "180", name: "Kenneth Jaysone C. Sanchez" },
          admin: "",
        },
        PPMS: {
          stands: "Program and Project Management Section",
          email: "",
          responsible: { employeeid: "180", name: "Noel T. Cahiles" },
          admin: "",
        },
        SRES: {
          stands: "Standard Regulation and Enforcement Section",
          email: "",
          responsible: { employeeid: "180", name: "Rodrigo R. Pechon" },
          admin: "",
        }
      }
    },
  },
  BACs: {
    // Both BAC 1 and BAC 2 Approving Person Cirilo N. Namoc
    "BAC_1": {
      stands: "BAC 1",
      email: "",
      admin: "",
      responsible: { employeeid: 701, name: "Edna N. Yu" }, // BAC Chair
      committee: {
        acting: { employeeid: 702, name: "Bienvenido D. Acabal" }, // Vice
        members: [
          { employeeid: 703, name: "Anna Delza S. Barimbao" },
          { employeeid: 703, name: "Leo S. Pelletero" },
          { employeeid: 703, name: "Lorelei B. Acha" },
          { employeeid: 703, name: "Grace len C. Dagala" },
          { employeeid: 703, name: "Aurea M. Madrio" },
        ],
        secretariat: {}
      }
    },
    "BAC_2": {
      stands: "BAC 2",
      email: "",
      admin: "",
      responsible: { employeeid: 73002, name: "Wilberto O. Castillo" },
      committee: {
        acting: { employeeid: 74005, name: "Gerry S. Avila" }, // Vice
        members: [
          { employeeid: 75001, name: "Mayolyn T. Majaducon" },
          { employeeid: 74003, name: "Norma B. Repol" },
          { employeeid: 74033, name: "Genelyn I. Milleza" },
          { employeeid: 74032, name: "Senador S. Ponce" },
          { employeeid: 74031, name: "Julius M. Galvan" },
        ],
        secretariat: {}
      }
    }
  },
  permissions
}


// =========================
// Funds Availability Sample
// =========================
const fundsAvailability = [
  { STO: { remaining_balance: 123456.60 } },
  { GASS: { remaining_balance: 123456.60 } }
];


// =========================
// Approval Steps (Small Value Procurement)
// =========================
const approvalStepsSVP = CONST_SVP;

const modesOfProcurement = CONST_MISC.modesOfProcurement;
const purchaseRequestRoles = CONST_MISC.purchaseRequestRoles;
// const modesOfProcurement = [
//   "Competitive Bidding",
//   "Limited Source Bidding",
//   "Direct Contracting",
//   "Repeat Order",
//   "Shopping",
//   "Negotiated Procurement",
//   "Emergency Procurement",
//   "Direct Procurement from Government Entities",
//   "Community Participation",
//   "Public-Private Partnership (PPP) Procurement",
//   "Other Fit-for-Purpose Modalities"
// ];


function getStepsDetails(stepNumber) {
  return approvalStepsSVP.find(step =>
    step.id === stepNumber
  );
}
function findAminByEmail(department, emailToFind) {
  for (let division in department.divisions) {
    const divisionData = department.divisions[division]
    if (divisionData.email === emailToFind) {
      return divisionData.admin
    }
  }
  return "Admin not found"
}
function createSessionForGuest(guest) {
  return jwt.sign(
    { id: guest.id, role: 'guest' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

// Helper to enrich a transaction with actions
function addColumnActions(page, scope) {
  if (!page) {
    return false
  }

  return {
    ...scope,
    actions: JSON.stringify({
      view: `/${page}/${scope.product_id}/view`,
      update: `/${page}/${scope.product_id}/update`,
      delete: `/${page}/${scope.product_id}/delete`
    })
  };
}



let transid = []

const app = express();
const router = express.Router();

const clientPath = `${__dirname}/client/`;
const modulesPath = `${__dirname}/node_modules/`;
const csvPath = `${__dirname}/`;
const adminPath = `${__dirname}/demo/`;
const viewsAssets = `${__dirname}/assets/`;

// const transPath = `${__dirname}/transactions.ejs`;

const SERVER_PORT = 3000;

// router.get('/', function(req, res, next) {
//   res.end()
// })

app.set("view engine", "ejs")
app.set("views", [
  path.join(__dirname, "pages"),
  path.join(__dirname, "views")
]);


app.use('/', require('./routes/root'))
app.use('/introjs', express.static(path.join(__dirname, 'node_modules/intro.js/minified')));
app.use(bodyParser.json());


const sheetsRouter = require('./routes/sheets');
const employeeRouter = require('./routes/employees');
const trasactionRouter = require('./routes/transactions');
const purchaseOrderRouter = require('./routes/purchaseOrders');
const disbursementVoucherRouter = require('./routes/disbursementVouchers');
const notifications = require('./routes/notifications');

const { styleText } = require('node:util');
const steps = require('./admin/const/steps');
const stagesMessages = require('./admin/const/messages');

console.log({ messages: stagesMessages['pr_numbering'].initial.title })

app.use('/api', sheetsRouter);
app.use('/api', employeeRouter);
app.use('/api', trasactionRouter);
app.use('/api', purchaseOrderRouter);
app.use('/api', disbursementVoucherRouter);
app.use('/api', notifications);

app.use(express.json());

//pages
app.use('/pages', express.static(csvPath))
app.use('/salary', express.static(clientPath));
app.use('/demo', express.static(adminPath))
//paths
app.use('/modules', express.static(modulesPath))
app.use('/client', express.static(clientPath))
app.use('/assets', express.static(viewsAssets))
app.use('/employees', express.static(viewsAssets))
app.use('/uploads', express.static('uploads'));

app.use(express.urlencoded({ extended: true }))
app.use(sanitizeInputMiddleware);
app.use(session({
  key: 'session_cookie_name',
  secret: 'your_secret_key',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }  // Set to `true` in production with HTTPS
}));
app.use(flash());




/////// SERVER
const server = createServer(app);
// const io = socketio(server);
const io = new Server(server)
app.set('io', io)
let connectedUserMap = new Map();
/////// endof SERVER

const { expressConnect, expressActivityLog } = _express(io, moment)

expressConnect()
// CRON JOBS
const { checkDueNotifications, incrementNotification, sendNotification } = _cronjobs(moment, io)
let countNotif = 0
// Define the cron job (this example runs every minute)
const task = cron.schedule('* * * * *', async () => {
  const remarks = await connection.getRemarks()

  console.log('Checking for due tasks...', new Date());
  const duedates = checkDueNotifications(remarks)
}, {
  scheduled: false
});
task.start()
// task.stop()
// ENDOFCRONJOBS

// EMAIL
let transporter = nodemailer.createTransport({
  service: 'gmail',  // Gmail service
  auth: {
    user: process.env.APP_EMAIL,  // Your Gmail address
    pass: process.env.APP_PASS      // Your App Password (not your main Gmail password)
  }
});
// endof EMAIL

app.use(async (req, res, next) => {

  // console.log('====================', connection);
  const notificationsService = new Notifications(connection);

  var components = ['Transactions', 'Employees', 'Documents']
  // console.log({ huh: res.locals.SESSION_USER })
  const { firstname, middlename, lastname } = req.session?.user || { firstname: '', middlename: '', lastname: '' };

  // Get only the first character of middlename, if it exists
  const middleInitial = middlename ? `${middlename.charAt(0)}.` : '';

  const fullname = `${firstname} ${middleInitial} ${lastname}`;

  // console.log(fullname);

  const sessionUser = req.session?.user;

  const [notifications, transactions, summaryTransaction, summaryEmployee, activities, summaryMarketScopes, filteredTransactions] = await Promise.all([
    notificationsService.getAll(sessionUser?.employeeid),
    // connection.getTransactions(),
    // connection.getPurchaseRequestsSummary(),
    // connection.getEmployeeSummary(),
    // // connection.getPurchaseRequestsActivity(),
    // // connection.getMarketScopesSummary(),
    // connection.getPurchaseRequestsByPreparedBy(fullname)
  ]);

  // Sort using Descending
  notifications?.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  // const filteredNotifications = {}
  const filteredNotifications = notifications;
  let role = '';
  let userDivision = '';
  let userSection = '';
  let userPosition = '';
  let availComponents = [];
  let totalTransactions = 0;

  if (sessionUser) {
    const {
      employeeid,
      components,
      role: userRole,
      experience: userExperience
    } = sessionUser;

    availComponents = components;

    const filteredActivity = activities?.filter(activity =>
      activity.assigned_to === employeeid
    );

    const productIds = filteredActivity?.map(activity => activity.product_id);
    const numericUserId = parseInt(employeeid, 10);
    // Filter notifications: created by or assigned to current user
    const safeParsePreparedBy = (value) => {
      if (value == null) return null;
      if (typeof value !== 'string') return value;
      const trimmed = value.trim();
      if (!trimmed || trimmed === 'undefined') return null;
      try {
        return JSON.parse(trimmed);
      } catch (err) {
        console.warn('Invalid JSON in prepared_by:', trimmed);
        return null;
      }
    };

    const parsedTransactions = transactions?.map(txn => ({
      ...txn,
      prepared_by: safeParsePreparedBy(txn.prepared_by)
    }));

    let filteredTransactions;

    filteredTransactions = parsedTransactions?.filter(txn =>
      txn.prepared_by?.employeeid === numericUserId || productIds?.includes(txn.product_id)
    );

    if (sessionUser && sessionUser?.roles) {
      sessionUser?.roles.includes('Guest') || sessionUser?.roles.includes('SuperAdmin')
        ? filteredTransactions = transactions
        : filteredTransactions = filteredTransactions;
    }

    totalTransactions = filteredTransactions?.length;

    // Always get a safe parsed object
    const parsedExperience = (() => {
      try {
        return JSON.parse(userExperience);
      } catch {
        return {
          lists: [{
            office: "Pending",
            section: "Pending",
            division: "Pending",
            position: "Pending",
            startdate: "2025-10-28",
            employment: "Contract of Service (COS)",
            arrangements: "On-site",
            status: true,
            enddate: "present",
            salary: ""
          }]
        };
      }
    })();

    // Now safely destructure
    const { lists: userSession } = parsedExperience;

    if (userSession?.length) {
      const { division, section, position } = userSession[0] || {};

      userDivision = division?.toUpperCase() || '';
      userSection = section?.toUpperCase() || '';
      userPosition = position?.toUpperCase() || '';
    }

    // Optional: Restore role from DB if needed
    // const roleData = await connection.getCurrentUserRole(employeeid);
    // role = roleData?.[0]?.role_name || 'user';asd

  }


  // console.log('SESSION', req.session?.user || JSON.parse(JSON.stringify(defaultNullUser)))
  const fullUrl = req.protocol + '://' + req.get('host');

  const { divisions } = department

  res.locals = {
    THRESHOLD: 2_000_000, // 2,000,000.00 
    HOST: fullUrl,
    ENVIRONMENT: process.env.NODE_ENV,
    TEST_MODE: process.env.TEST_MODE,
    TEST_UNIT: process.env.TEST_UNIT,
    SESSION_USER: req.session?.user,
    SESSION_USER_LOG: {
      designation: {
        division: sessionUser ? findDivisionBySection(divisions, userDivision) : 'PENDING',
        section: sessionUser ? userSection : null,
        position: sessionUser ? userPosition : null,
      },
      components: sessionUser ? availComponents : null,
    },
    ROUTEINFO: {
      path: req.path,
    },
    DEPARTMENT: JSON.stringify(department),
    // NOTIFICATIONS: countNotif,
    // NOTIFICATIONS: (req.url === '/login') ? countNotif:JSON.stringify(notifications), // *** DO NOT REMOVE
    NOTIFICATIONS: JSON.stringify(filteredNotifications),
    logonUser: JSON.stringify(req.session.user),
    perClassification: {},
    dafaultTransactionData: CONST_MISC,
    defaultData: _preDefaultData,
    purchaseRequestStatuses,
    CONST_STAGES,
    path: req.url,
    path2: req.path,
    currentPath: req.path,
    isHome: req.originalUrl,
    moment,
    approval_steps: approvalStepsSVP,
    modesOfProcurement,
    purchaseRequestRoles,
    PROCUREMENT: {
      currentLaw: 'RA120092025',
      previousLaw: 'RA91842002',
    },
    parseExperience(raw) {
      const empty = { lists: [] };
      if (!raw) return empty;
      try {
        let exp = raw;
        if (typeof exp === 'string') {
          exp = exp.trim().replace(/^'+|'+$/g, '');
          exp = JSON.parse(exp);
          if (typeof exp === 'string') exp = JSON.parse(exp);
        }
        return exp && Array.isArray(exp.lists) ? exp : empty;
      } catch (err) {
        console.error('Bad experience JSON:', err.message);
        return empty;
      }
    },
    getUserDivisionResponsible: (division) => {
      const divisionData = department.divisions[division];
      return divisionData ? divisionData.responsible : null;
    },
    getUserResponsible: (division, section) => {


      const divisionData = department.divisions[division];

      const results = (() => {
        if (!divisionData) return null;

        // If section equals division → only return division responsible
        if (division === section) {
          return { division: divisionData.responsible };
        }

        // If section head is equal to sessions users → return division responsible only
        if (divisionData.sections[section]?.responsible?.employeeid == res.locals.SESSION_USER.employeeid) {
          return { division: divisionData.responsible };
        }

        // If section exists inside division → return both
        if (divisionData.sections?.[section]) {
          return {
            division: divisionData.responsible,
            section: divisionData.sections[section].responsible
          };
        }

        // Fallback → return only division responsible
        return { division: divisionData.responsible };
      })();

      // console.log('Responsible fetched:', { division, section, results });
      return results;

    },
    getBACInfo(bacKey, type = "responsible") {
      const bac = department.BACs[bacKey];
      if (!bac) return null;

      if (type === "responsible") {
        return bac.responsible || null;
      }
      if (type === "committee") {
        return bac.committee || null;
      }
      return null;
    },
    SUMMARY: {
      transactions: JSON.stringify(summaryTransaction?.[0]),
      totalTransactions,
      employees: JSON.stringify(summaryEmployee?.[0]),
      market_scopes: JSON.stringify(summaryMarketScopes?.[0])
    },
    STEPS: {
      //lists: approvalStepsSVP,
      messages: stagesMessages,
      isResponsibleForCurrentStage: (responsiblePerson, currentStage) => {
        const stages = CONST_STAGES[responsiblePerson]

        if (!stages || !currentStage) {
          return false;
        }

        return stages.includes(currentStage);
      },
      lists: (transaction) => {
        const { STEPS } = res.locals;
        return STEPS?.getApprovalSteps(transaction);
      },
      getApprovalSteps: (transaction) => {
        if (Number(transaction?.approved_budget || 0) > res.locals.THRESHOLD) {
          return CONST_PB;
        }
        return CONST_SVP;
      },
      getTotalSteps: (transaction) => {
        if (Number(transaction.approved_budget) < res.locals.THRESHOLD) {
          return CONST_PB.length;
        }
        return CONST_SVP.length;
      },
      getCurrentProgress: (steps, product_id, transaction) => {
        const { STEPS } = res.locals
        let current_step = STEPS.getCurrentStep(steps, product_id)
        const current_step_number = parseInt(current_step?.steps_number, 10) || 1;
        const current_step_title = transaction
          ? STEPS.getTitleByTransaction(transaction, current_step_number)
          : STEPS.getTitleById(current_step_number);
        const current_step_stage = transaction
          ? STEPS.getStageByTransaction(transaction, current_step_number)
          : null;
        return { current_step_title, current_step_number, current_step_stage };
      },
      getCurrentStep: (steps, product_id) => {
        const step = steps.find(step => step.product_id === product_id);
        return step ? step : null;
      },
      getDetails: (id) => {
        const { STEPS } = res.locals
        return STEPS?.lists().find(step => step.id === id);
      },
      getTitleById: (step_id) => {
        const { STEPS } = res.locals
        const step = STEPS?.lists().find(step => step.id === step_id);
        return step ? step.steps_title : `(-) Unknown Step (step_id: ${step_id})`;
      },
      getTitleByTransaction: (transaction, step_id) => {
        const { STEPS } = res.locals
        const step = STEPS?.getApprovalSteps(transaction)
        const findStep = step.find(step => step.id === step_id);
        return findStep ? findStep.steps_title : `(+) Unknown Step (step_id: ${step_id})`;
      },
      getPeriodByTransaction: (transaction, step_id) => {
        const { STEPS } = res.locals
        const step = STEPS?.getApprovalSteps(transaction)
        const findStep = step.find(step => step.id === step_id)
        return findStep ? findStep.period : `(+) Unknown Period (step_id: ${step_id})`
      },
      getStageByTransaction: (transaction, step_id) => {
        const stepNumber = Number(step_id);
        if (!Number.isInteger(stepNumber)) return null;

        const { STEPS } = res.locals
        const step = STEPS?.getApprovalSteps(transaction).find(step => step.id === stepNumber);
        return step?.stage || null;
      },
      getCurrentStageGroup(transaction, currentId) {

        // console.log({ transaction, currentId })

        const { STEPS } = res.locals;
        const workflow = STEPS?.getApprovalSteps(transaction);
        const totalSteps = STEPS?.getTotalSteps(transaction);
        // const workflow = steps;

        if (!workflow) {
          console.error(`Unknown transaction type: ${workflow}`);
          return null;
        }

        if (currentId >= totalSteps) {
          return { group: 'completed' };
        }

        // Find the current step
        const currentStep = workflow.find(step => step.id === currentId);
        if (!currentStep) {
          console.error(`Step id ${currentId} not found in ${workflow}`);
          return null;
        }

        // Group stages by broad categories
        const groups = {
          pr: ['prepared_by', 'pr_preparation', 'division_head_approval', 'pr_numbering', 'fund_allocation', 'budget_earmarking', 'approval_pr'],
          canvassing: ['quotation_form_preparation', 'canvassing', 'supplier_engagement', 'supplier_serving', 'bid_submission', 'bac_evaluation', 'review_and_posting', 'distribution_of_canvass', 'abstract_and_resolution'],
          awarding: ['award_preparation', 'award_segregation', 'noa_and_resolution_approval', 'noa_confirmation_and_po_joc', 'posting_of_award'],
          po: ['po_preparation', 'po_contract_preparation', 'ors_burs_signing', 'budget_endorsement', 'funds_availability', 'obligation_request', 'po_joc_processing', 'po_joc_approval', 'executive_signoff', 'supplier_confirmation', 'ntp_approval', 'ntp_confirmation', 'posting_update', 'serving_po_joc'],
          delivery: ['delivery_preparation', 'delivery_approval', 'delivery_confirmation', 'project_implementation', 'inspection_scheduling', 'inspection', 'acceptance', 'documentation', 'final_acceptance', 'turnover_docs'],
          dv: ['voucher_preparation', 'voucher_signing', 'voucher_approval', 'voucher_processing'],
          payments: ['payment_processing', 'check_preparation', 'ada_review', 'check_signing', 'fund_release', 'release_payment', 'liquidation', 'final_signoff']
        };

        // Find which group the current stage belongs to
        const groupName = Object.keys(groups).find(group =>
          groups[group].includes(currentStep.stage)
        );

        return {
          currentStep,
          group: groupName || 'proposal'
        };
      },
      isComplete(transaction, currentId) {
        const { STEPS } = res.locals;
        const totalSteps = STEPS?.getTotalSteps(transaction);

        return totalSteps > currentId ? true : false;
      },
      // using the '__' for permanently
      async __details(product_id, current_step_id) {
        const { STEPS } = res.locals

        const transaction = await connection.getTransactionById(product_id)
        const lists = STEPS?.lists(transaction[0])
        const prevStep = lists.find(step => step.id === parseInt(current_step_id));
        const nextStep = lists.find(step => step.id === parseInt(current_step_id + 1));

        return { prevStep, nextStep }
      }
    },
    UTILS: {
      hashPasswordUtils,
      authenticateUserUtils,
      peso,
      isValidJSON,
      statusText,
      addLeadingZeros,
      findDivisionBySection,
      toCapitalize,
      isActive,
      getDivisionAndPosition,
      getTransactionById: async (id) => {
        const result = await connection.getTransactionById(id)
        return JSON.stringify(result[0])
      },
      getEmployeeById: async (id) => {
        const result = await connection.getEmployeeById(id);
        // console.log('Fetching employee by ID:', result);
        return JSON.stringify(result[0]);
      },
      generateReferenceCode: (row) => {
        const requestID = addLeadingZeros(row.id, 3)
        return `MSC${moment(row.prepared_by_date).format('YYYYMMDD')}-${requestID}`
      },
      generatePRCode: (row) => {
        const requestID = addLeadingZeros(row.product_id)
        return `PR${moment(row.pr_date).format('YYYYMMDD')}-${requestID}`
      },

      generatePRCode_v2(isSTO = false, row, res) {
        const preparedByEmployeeId = row.prepared_by?.employeeid || '0000';
        const { division = 'UNKNOWN', section = 'UNKNOWN' } =
          res.locals.UTILS.getDivisionAndPosition(preparedByEmployeeId) || {};

        if (division === 'UNKNOWN' || section === 'UNKNOWN') {
          console.warn(`Division or Section not found for employee ID: ${preparedByEmployeeId}`);
        }

        const year = moment(row.pr_date).format('YY');
        const paddedId5 = addLeadingZeros(row.product_id, 5);
        const paddedId4 = addLeadingZeros(row.product_id, 4);

        // Handle STO case first
        if (isSTO) {
          if (division === 'FOD' && section === 'LIVESTOCK') {
            return `FOD-L-STO-${year}-${paddedId5}`;
          }
          return `${division}-STO-${year}-${paddedId5}`;
        }

        // Handle FOD division
        if (division === 'FOD') {
          if (section === 'RICE') {
            return `FOD-RICE-${year}-${paddedId5}`;
          }
          if (section === 'LIVESTOCK') {
            return `FOD-L-${year}-${paddedId5}`;
          }
          if (section === 'CORN') {
            return `FOD-CORN-${year}-${paddedId5}`;
          }
          if (section === 'HVCDP') {
            return `FOD-HVCDP-${year}-${paddedId5}`;
          }
          if (section === 'NUPAP') {
            return `FOD-NU-${year}-${paddedId5}`;
          }
        }

        // Default fallback
        return `PR${moment(row.pr_date).format('MM-DD-YY')}${paddedId4}`;
      },

      generatePOCode: (pr_id) => {
        const requestID = addLeadingZeros(pr_id, 4)
        return `PO${moment().format('MM-DD-YY')}${requestID}`;
      },
      getPOCode: (po_date, pr_id) => {
        const requestID = addLeadingZeros(pr_id, 4)
        return `PO${moment(po_date).format('MM-DD-YY')}${requestID}`;
      },
      generateDVCode: (po_id) => { // 26-05-0001
        const requestID = addLeadingZeros(po_id, 4)
        return `${moment().format('YY-MM')}-${requestID}`;
      },
      generateSupplierCode: (supplier_id) => {
        supplier_id = parseInt(supplier_id, 10) + 1 || 0; // Ensure it's a number
        const requestID = addLeadingZeros(supplier_id, 4)
        return `SUP${requestID}`;
      },
      getFundSources: (row) => {
        let { fund_source } = row;
        if (!fund_source) return [];

        try {
          const parsed = JSON.parse(fund_source);

          if (Array.isArray(parsed)) {
            return parsed.map(item => {
              const [fund, meta] = item.source.split('::');
              const [paps, cls, obj, desc, source] = meta.split(' | ').filter(Boolean);

              return {
                fund,
                paps,
                cls,
                obj,
                desc,
                source,
                // You can also add combined display strings if needed:
                displayFull: `${fund} | ${paps} | ${cls} | ${obj} | ${desc} | ${source}`,
                displayShort: `${cls} | ${obj} | ${desc}`
              };
            });
          }
        } catch (err) {
          console.error("Error parsing fund_source:", err);
        }

        return [];
      },
      progressBar: (row) => {
        const { STEPS, activities } = res.locals;
        const { getApprovalSteps, getTotalSteps, getCurrentStep, getDetails, getTitleByTransaction } = STEPS

        const product_id = row.product_id
        const mapActivities = activities.sort((a, b) => b.id - a.id).filter(activity => activity.product_id === product_id)

        let current_step = getCurrentStep(mapActivities, product_id)

        const current_step_number = current_step?.steps_number
        const current_step_title = getTitleByTransaction(row, current_step_number)

        if (current_step_number > 0) {
          const progress = Number((current_step_number / getTotalSteps(row)) * 100).toFixed(2);

          const progressCheck = (progress >= 100) ? 'progress-completed' : 'in-progress';

          var html = `<label>${row.bid_notice_title}</label><div class="progress progress-sm ${progressCheck}" style="height: 5px;"><div class="progress-bar" style="width: ${progress}%" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-title="${current_step_title}"></div></div>`

          return (progress > 0) ? `${html}` : '';
        }

        return `<label>Unknown for Classic</label>`;
      },
      addColumnActions(page, scope) {
        if (!page) {
          return false
        }

        return {
          ...scope,
          actions: JSON.stringify({
            view: `/${page}/${scope.product_id}/view`,
            update: `/${page}/${scope.product_id}/update`,
            delete: `/${page}/${scope.product_id}/delete`
          })
        };
      }
    },
    userAvailComponents: (component) => {
      // Single component
      if (typeof component === 'string') {
        return availComponents?.includes(component);
      }

      // Multiple components
      if (Array.isArray(component)) {
        return availComponents.every(c => components.includes(c));
      }

      return false;
    },
    isGuest: () => {
      return SESSION_USER?.roles.includes('Guest');
    },
    isSuperAdmin: () => {
      return SESSION_USER?.roles.includes('SuperAdmin') || SESSION_USER?.roles.includes('Executive') || SESSION_USER?.roles.includes('Director') || SESSION_USER?.roles.includes('RTD');
    },
    trimName(fullName) {
      const parts = fullName.trim().split(' ');
      if (parts.length === 0) return '';

      const firstInitial = parts[0].charAt(0).toUpperCase();
      const lastName = parts[parts.length - 1];

      return `${firstInitial}. ${lastName}`;
    },
    hasAllowedRole(allowedRoles, userRoles = SESSION_USER?.roles) {
      // Coerce allowedRoles to array if it's a string
      if (typeof allowedRoles === 'string') {
        allowedRoles = [allowedRoles];
      }

      // Parse userRoles if it's a stringified array
      if (typeof userRoles === 'string') {
        try {
          userRoles = JSON.parse(userRoles);
        } catch (e) {
          console.warn('Failed to parse userRoles string:', userRoles);
          return false;
        }
      }

      if (!Array.isArray(userRoles)) {
        // console.warn('userRoles is not an array:', userRoles);
        return false;
      }

      const normalizedUserRoles = userRoles.map(r => r.trim().toLowerCase());
      return allowedRoles.some(role => normalizedUserRoles.includes(role.trim().toLowerCase()));
    },
    isCreatorOfTransaction(transaction) {
      const SESSION_USER = res?.locals?.SESSION_USER;
      const employeeId = SESSION_USER?.employeeid;

      let preparedBy = transaction?.prepared_by;

      // Check if preparedBy is a string and needs parsing
      if (typeof preparedBy === 'string') {
        try {
          preparedBy = JSON.parse(preparedBy);
        } catch (error) {
          if (process.env.NODE_ENV !== 'production') {
            console.error('Failed to parse prepared_by:', error);
          }
          return false; // Invalid JSON, cannot verify ownership
        }
      }

      const preparedById = preparedBy?.employeeid;
      const isOwner = employeeId === preparedById;

      if (process.env.NODE_ENV !== 'production') {
        // console.log('Ownership Check:', { employeeId, preparedById, isOwner });
      }

      return isOwner;
    },
    canUpdateTransaction(employee, transaction_activity) {
      // console.log({ canUpdateTransaction: { employee, transaction_activity } });

      if (!transaction_activity || !transaction_activity.assigned_to) {
        return false;
      }

      return employee.employeeid === transaction_activity.assigned_to;
    },
    async getEmployeesUnderDivision(id) {
      try {
        console.log('Fetching employees under division ID:', id);
        const employees = await connection.getEmployeesUnderSameDivision(id);

        if (!Array.isArray(employees)) {
          console.warn('Expected an array but got:', typeof employees);
          return [];
        }
        console.log(`Found ${employees.length} employees under division ID ${id}`, employees);
        return JSON.stringify(employees);
      } catch (error) {
        console.error('Error fetching employees under division:', error);
        return [];
      }
    },
    getEmployeesInSameDivision(targetId) {
      // Helper to safely extract division from experience JSON
      const extractDivision = (employee) => {
        try {
          const exp = JSON.parse(employee.experience);
          return exp.lists?.[0]?.division || null;
        } catch (e) {
          return null;
        }
      };

      const targetEmployee = req.employees.find(emp => emp.employeeid === targetId);
      if (!targetEmployee) return [];

      const targetDivision = extractDivision(targetEmployee);
      if (!targetDivision) return [];
      const filteredEmployees = req.employees.filter(emp => extractDivision(emp) === targetDivision);
      return JSON.stringify(filteredEmployees) || null;
    },
    getEmployeedDetailsById(id) {
      if (!req.employees || !Array.isArray(req.employees)) {
        return null;
      }
      console.log('Getting employee details for ID:', id);

      const employee = req.employees.find(emp => emp.employeeid === id);
      // const { password, ...rest } = employee
      return JSON.stringify(employee) || {};
    },
    getCurrentHolderOfTransaction(transaction_id) {
      const { activities } = res.locals
      const activity = activities
        ?.filter(act => act.product_id === transaction_id && act.status === 'pending' && act.assigned_to);

      return (activity?.length > 0) ? activity[0].assigned_to : false;
    },
  };

  const { SESSION_USER, SESSION_USER_LOG, SUMMARY } = res.locals
  // console.log('Session User:', { SUMMARY });

  next();
});

// app.use(async (req, res, next) => {
//   const employeesService = new Employees(connection);
//   try {
//     const employees = await employeesService.getAll();
//     // res.json(employees);

//     // console.log({ employees });

//     next();
//   } catch (error) {
//     console.error("Error loading employees:", error);
//     res.status(500).send("Internal Server Error: Middleware Load Employees assss");
//   }
// });

const loadAllTransactions = async (req, res, next) => {
  const transactionsService = new Transactions(connection);
  try {
    // const transactions = await connection.getTransactions();
    const transactions = await transactionsService.getAll();
    // Sanitize prepared_by field - convert literal "undefined" strings to null
    res.locals.transactions = transactions?.map(tx => ({
      ...tx,
      prepared_by: (tx.prepared_by === 'undefined' || tx.prepared_by === null || tx.prepared_by === undefined)
        ? null
        : tx.prepared_by
    })) || [];

    next();
  } catch (error) {
    console.error("Error loading transactions:", error);
    res.status(500).send("Internal Server Error: Middleware Load Transactions");
  }
}
const loadAllEmployees = async (req, res, next) => {
  const employeesService = new Employees(connection);
  try {
    const employees = await employeesService.getAll();
    req.employees = employees;
    res.locals.employees = employees;
    next();
  } catch (error) {
    console.error("Error loading employees:", error);
    res.status(500).send("Internal Server Error: Middleware Load Employees");
  }
}
const loadAllActivities = async (req, res, next) => {
  try {
    res.locals.activities = await activitiesService.getTransactionActivity();
    next();
  } catch (error) {
    console.error("Error loading activities:", error);
    res.status(500).send("Internal Server Error: Middleware Load Activities");
  }
}
const loadAllSuppliers = async (req, res, next) => {
  const suppliersService = new Suppliers(connection);
  try {
    res.locals.SUPPLIERS = await suppliersService.getAll();
    next();
  } catch (error) {
    console.error("Error loading suppliers:", error);
    res.status(500).send("Internal Server Error: Middleware Load Suppliers");
  }
}
const loadAllMarketScopes = async (req, res, next) => {
  const marketScopesService = new MarketScoping(connection);
  try {
    const marketScopes = await marketScopesService.getAll();
    res.MARKET_SCOPES = marketScopes;
    res.locals.MARKET_SCOPES = marketScopes;
    next();
  } catch (error) {
    console.error("Error loading market scopes:", error);
    res.status(500).send("Internal Server Error: Middleware Load Market Scopes");
  }
}

const loadAllFunds = async (req, res, next) => {
  try {
    // res.locals.FUNDS = await connection.getFunds('current');
    res.locals.FUNDS = await Promise.all([
      connection.getFunds('current'),
      connection.getFunds('continuing')
    ]);
    next();
  } catch (error) {
    console.error("Error loading funds:", error);
    res.status(500).send("Internal Server Error: Middleware Load Funds");
  }
}

const loadAllPurchaseOrders = async (req, res, next) => {
  try {
    res.locals.PURCHASE_ORDERS = await purchaseOrdersService.getPurchaseOrders();
    next();
  } catch (error) {
    console.error("Error loading purchase orders:", error);
    res.status(500).send("Internal Server Error: Middleware Load Purchase Orders");
  }
}

function restrict(req, res, next) {
  // If user is authenticated, proceed
  if (req.session && req.session.isAuthenticated) {
    return next();
  }
  // If not authenticated, redirect to login (always redirect, regardless of environment)
  return res.redirect('/login');
}

function isArchived(req, res, next) {
  const { archive } = res.locals.data || {};

  console.log({ pageData: res.locals.data })

  if (archive === true || archive === 1 || archive === '1') {
    return res.status(404).render('404');
  }

  next();
}

function getDivisionAndPosition(experienceJson) {
  try {
    const parsed = JSON.parse(experienceJson);
    const firstEntry = parsed.lists?.[0];

    if (!firstEntry) {
      console.warn("No experience entries found.");
      return null;
    }

    const { division, position } = firstEntry;
    return { division, position };

  } catch (error) {
    console.error("Failed to parse experience JSON:", error);
    return null;
  }
}

// // Example use
// const experienceString = '{"lists": [{"office": "DA RFO7", "salary": "12333", "status": true, "enddate": "present", "division": "BUDGET", "position": "budget", "startdate": "2025-06-20", "employment": "Temporary", "arrangements": "On-site"}]}';

// const result = extractDivisionAndPosition(experienceString);
// console.log(result); // { division: "BUDGET", position: "budget" }

// FILE UPLOADS
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir); // Create the uploads directory if it doesn't exist
    }
    cb(null, uploadDir); // Save files in the 'uploads' directory
  },
  filename: (req, file, cb) => {
    // Rename the file using a unique name
    const ext = path.extname(file.originalname);
    const newFileName = `file_${Date.now()}_${Math.floor(Math.random() * 1000)}${ext}`;
    cb(null, newFileName); // Rename the file
  }
});

const upload = multer({ storage: storage });
// endof FILE UPLOADS

// POST route for multiple file upload
app.post('/upload', upload.array('fileToUpload[]'), async (req, res) => {
  console.log('assssssssssssssssssssss', req.body.refid)
  if (req.files && req.files.length > 0) {
    // Send response with the new file names
    const fileNames = req.files.map(file => file.filename);

    if (req.body.refid) {
      const { refid } = req.body
      const updateDocumentAttachements = {
        set: {
          attachments: fileNames,
          updated_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
        },
        where: {
          id: refid
        }
      }
      // If the Document is Updated successfully
      // it will now generate a new remarks
      const result = await connection.updateDocumentTrackerStatus(JSON.stringify(updateDocumentAttachements))
      if (result) {
        const { username } = res.locals.SESSION_USER
        const createActivity = {
          refid,
          message: "File attachments have been successfully added.",
          reciever: "N/A",
          attachments: fileNames,
          created_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
          created_by: username,
        }
        await connection.createDocumentTrackerActivity(JSON.stringify(createActivity))
      }
    }

    res.json({ files: fileNames });
  } else {
    res.status(400).json({ error: 'No files uploaded' });
  }
});

app.get('/', restrict, loadAllTransactions, loadAllActivities, loadAllMarketScopes, async function (req, res) {

  const [
    totalApprovedBudget,
    countPerPRClassification,
    countPerProcurementType,
    cardsData,
    dataFromLast7Days
  ] = await Promise.all([
    transactionsService.getTotalApprovedBudget(),
    transactionsService.countPerPRClassification(),
    transactionsService.countPerProcurementType(),
    transactionsService.cardsData(),
    remarksService.getDataFromLast7Days('date')
  ]);

  // var charts = cardsData?.reduce((acc, { table_name, row_count, total_sum }) => {
  //   acc[table_name] = { row_count, total_sum };
  //   return acc;
  // }, {});

  const charts = (cardsData?.prClassifications ?? []).reduce((acc, item) => {
    acc[item.pr_classification] = item.item_count;
    return acc;
  }, {});

  const safeCardsData = charts || { employees: { row_count: 0, total_sum: 0 }, transactions: { row_count: 0, total_sum: 0 }, notifications: { row_count: 0, total_sum: 0 } };

  // console.log({ safeCardsData })

  // console.log('countPerPRClassification', countPerPRClassification)

  const perPRClassification = countPerPRClassification.reduce((acc, { pr_classification, item_count }) => {
    acc[pr_classification] = item_count;
    return acc;
  }, {});

  // console.log('perPRClassification', perPRClassification)


  if (res.locals.PROCUREMENT.currentLaw !== 'RA120092025') {

    res.render('index', {
      title: "Dashboard",
      header: "Some users",
      totalApprovedBudget: JSON.stringify(totalApprovedBudget[0]),
      perClassification: JSON.stringify(perPRClassification),
      tableDashboard: JSON.stringify(dataFromLast7Days),
      cardsData: safeCardsData,
    });
  } else {
    // console.log({ countPerPRClassification })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/global.js'],
        styles: [],
        innerContent: '../pages/ra12009/index',
        title: "Dashboard",
        description: "Department of Agriculture - Regional Field Office 7",
        ...res.locals,
        totalApprovedBudget: JSON.stringify(totalApprovedBudget[0]),
        perClassification: JSON.stringify(countPerPRClassification),
        perProcurementType: JSON.stringify(countPerProcurementType),
        tableDashboard: JSON.stringify(dataFromLast7Days),
        cardsData: safeCardsData,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  }

});

app.get('/market-scope', restrict, loadAllMarketScopes, async (req, res) => {

  try {
    const marketScopes = await marketScopingService.getAll();

    // Map over each record and add actions
    const enrichedMarketScopes = marketScopes.map(scope => ({
      ...scope, // keep existing fields
      actions: JSON.stringify({
        view: `/market-scope/${scope.id}/view`,
        update: `/market-scope/${scope.id}/update`,
        delete: `/market-scope/${scope.id}/delete`
      })
    }));

    // console.log('Enriched Market Scopes:', enrichedMarketScopes);

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/market-scope.js'],
        styles: ['/assets/css/pages/market-scope.css'],
        innerContent: '../pages/market-scope/index',
        title: "Market Scope List",
        description: "List of Market Scope Analysis Submissions",
        datatables: enrichedMarketScopes,
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/market-scope/new', restrict, loadAllSuppliers, async (req, res) => {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/market-scope.js'],
        styles: ['/assets/css/pages/market-scope.css'],
        innerContent: '../pages/market-scope/new',
        title: "Add New Market Scope",
        description: "Republic Act No. 12009 — Section 10, IRR, and Project Procurement Management Plan (Principle of Proportionality)",
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/market-scope/:id/view', restrict, loadAllTransactions, async (req, res) => {
  try {
    // const innerHTML = await connection.getMarketScopes({id: req.params.id})
    const [innerHTML, activities] = await Promise.all([
      marketScopingService.getById(req.params.id),
      activitiesService.getAll()
    ]);

    if (!innerHTML) {
      return res.status(404).send('Market Scope Analysis Not Found');
    }

    const { project_title, reference_number } = innerHTML;
    const tables = await transactionsService.getByIds(reference_number)

    console.log({ innerHTML, tables })

    // Sanitize prepared_by in fetched tables as well
    const cleanedTables = tables//?.map(tx => ({
    //   ...tx,
    //   prepared_by: (tx.prepared_by === 'undefined' || tx.prepared_by === null || tx.prepared_by === undefined)
    //     ? null
    //     : tx.prepared_by
    // })) || [];

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        styles: ['/assets/css/pages/market-scope.css'],
        scripts: ['/assets/js/pages/market-scope.js'],
        innerContent: '../pages/market-scope/view',
        title: project_title,
        description: "",
        results: innerHTML,
        _datatables: cleanedTables,
        _steps: activities.sort((a, b) => b.id - a.id),
        options: {
          hideTitle: true,
          uniqueId: req.params.id,
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error Viewing Market Scope: Results', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/market-scope/:id/results', restrict, async (req, res) => {
  try {
    const [innerHTML, scopesResults, activities] = await Promise.all([
      marketScopingService.getMarketScopes({ id: req.params.id }),
      marketScopingResultsService.getMarketScopesResults({ scoping_id: req.params.id }),
      activitiesService.getAll()
    ]);

    if (!innerHTML || innerHTML.length === 0) {
      return res.status(404).send('Market Scope Analysis Not Found');
    }

    const { project_title, reference_number } = innerHTML[0];

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/market-scope.js'],
        innerContent: '../pages/market-scope/results',
        title: "Market Scoping Results",
        description: "Indicate recommendations based on the market scoping activities undertaken (RA 12009 IRR, Section 10.4).",
        results: { 0: innerHTML[0], 1: scopesResults[0] },
        // _datatables: tables,
        _steps: activities.sort((a, b) => b.id - a.id),
        options: {
          // hideTitle: true,
          uniqueId: req.params.id
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error Viewing Market Scope:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/market-scope/:id/print', restrict, async (req, res) => {
  try {
    const [innerHTML, scopesResults, activities] = await Promise.all([
      connection.getMarketScopes({ id: req.params.id }),
      connection.getMarketScopesResults({ scoping_id: req.params.id }),
      connection.getTransactionActivity()
    ]);

    if (!innerHTML || innerHTML.length === 0) {
      return res.status(404).send('Market Scope Analysis Not Found');
    }

    const { project_title, reference_number } = innerHTML[0];

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'custom-page.ejs'),
      {
        styles: [],
        scripts: ['/assets/js/pages/market-scope.js'],
        innerContent: '../pages/market-scope/print',
        title: "Market Scoping Results",
        description: "Indicate recommendations based on the market scoping activities undertaken (RA 12009 IRR, Section 10.4).",
        results: { 0: innerHTML[0], 1: scopesResults[0] },
        // _datatables: tables,
        _steps: activities.sort((a, b) => b.id - a.id),
        options: {
          hideTitle: true,
          uniqueId: req.params.id
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error Viewing Market Scope:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/market-scope/:id/update', restrict, loadAllSuppliers, async (req, res) => {
  try {
    const [innerHTML, activities] = await Promise.all([
      marketScopingService.getById(req.params.id),
      marketScopingService.getAll()
    ]);

    // console.log({ innerHTML })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/market-scope.js'],
        styles: ['/assets/css/pages/market-scope.css'],
        innerContent: '../pages/market-scope/new',
        title: "Update Market Scoping",
        results: innerHTML,
        description: "Republic Act No. 12009 — Section 10, IRR, and Project Procurement Management Plan (Principle of Proportionality)",
        ...res.locals,
        options: {
          update: true,
          uniqueId: req.params.id
        },
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/market-scope/:id/delete', restrict, async (req, res) => {
  try {
    const { id } = req.params;
    const deleteResult = await connection.archive('market_scoping', id);

    console.log({ deleteResult });

    if (deleteResult.affectedRows > 0) {
      req.flash('success', 'Market Scope Analysis Deleted Successfully!');

      console.log({ flash: req.flash() });
    } else {
      // res.status(404).json({ status: 404, message: 'Market Scope Analysis Not Found' });
      req.flash('error', 'Market Scope Analysis Not Found!');
    }

    return res.redirect(`/market-scope`);
  } catch (error) {
    console.error('Error deleting market scope analysis:', error);
    res.status(500).json({ status: 500, message: 'Internal Server Error', error: 'Error deleting market scope analysis' });
  }
});


app.post('/api/market-scope', restrict, async (req, res) => {
  try {
    console.log('Market Scope Analysis Request Body:', req.body);
    const scopeResults = await connection.postMarketScope(req.body);
    res.status(201).json({ status: 201, message: 'Market Scope Analysis Submitted!', response: scopeResults });
  } catch (error) {
    console.error('Error fetching market scope analysis:', error);
    res.status(500).json({ status: 500, message: 'Internal Server Error', error: 'Error fetching market scope analysis' });
  }
});

app.post('/api/market-scope-results', restrict, async (req, res) => {
  try {
    console.log('Market Scope Analysis Results:', req.body);
    const scopeResults = await connection.postMarketScopeResults(req.body);
    res.status(201).json({ message: 'Market Scope Analysis Results Submitted!', response: scopeResults });
  } catch (error) {
    console.error('Error fetching market scope analysis results:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.get('/api/check-scoping/:id', async (req, res) => {
  const scopingId = req.params.id;

  try {
    const rows = await connection.getMarketScopesResults({ scoping_id: scopingId })

    res.json({ exists: rows.length > 0 });
  } catch (err) {
    console.error("Error checking scoping:", err);
    res.status(500).json({ exists: false, error: err.message });
  }
});


app.get('/template', async function (req, res) {
  let renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
    {
      title: "Template 2",
      ENVIRONMENT: res.locals.ENVIRONMENT,
      TEST_MODE: res.locals.TEST_MODE,
      NOTIFICATIONS: JSON.stringify({}),
      perClassification: {},
      path: req.path,
      path2: req.path,
      innerContent: '../employees/index2',
      employees: []
    });
  // Rendered HTML
  res.status(200).send(renderedHtml)
})

app.get('/template2', async function (req, res) {
  let renderedHtml = await ejs.renderFile(path.join(__dirname, 'components', 'charts', 'pie.ejs'), {});
  renderedHtml += await ejs.renderFile(path.join(__dirname, 'components', 'notifications', 'index.ejs'),
    { message: "HAHAHHA" });
  res.status(200).send(renderedHtml)
})

// Endpoint to get the countNotif value
app.get('/api/notifications', async (req, res) => {
  const notificationsService = new Notifications(connection);
  const notifications = await notificationsService.getAll(res.locals.SESSION_USER);
  res.json({ notifications, counts: notifications.length });
});

app.get('/404', (req, res) => {
  res.status(404).render('404', {
    title: 'Page Not Found',
    component: 'Page'
  });
});

app.get('/unauthorized', (req, res) => {
  res.status(404).render('unauthorized', {
    title: 'Page Not Found',
    component: 'Page'
  });
});

app.get('/login', async (req, res) => {
  try {
    const guestToken = req.query.guest_token;

    // 🔐 Guest Token Login via GET
    if (guestToken) {
      const guest = await connection.findGuestToken(guestToken);

      if (!guest || guest.status !== 'active') {
        req.session.error = 401;
        return res.status(404)
      }

      const token = jwt.sign({ guestId: guest.id }, process.env.JWT_SECRET, { expiresIn: '1h' });

      req.session.user = guest;
      req.session.isAuthenticated = true;
      req.session.token = token;
      req.session.isGuest = true;

      return res.redirect('/guest-dashboard');
    }
    if (req.session.user && req.session.isAuthenticated) {
      return res.redirect('/')
    }
    // 🧭 No token? Show login page
    res.render('login', { error: req.session.error || null, title: "Login", guestToken: uuidv4() });
  } catch (error) {
    console.error('Guest login error:', error);
    res.status(500).send('Internal Server Error');
  }
});

app.post('/login', async (req, res) => {
  const employeesService = new Employees(connection);
  try {
    const guestToken = req.query.guest_token;

    // 🔐 Guest Token Login
    if (guestToken) {
      const guest = await guestTokensService.findGuestToken(guestToken);

      if (!guest || guest.status !== 'active') {
        req.session.error = 401;
        return res.redirect('/login');
      }

      const token = jwt.sign({ guestId: guest.id }, 'secret_key', { expiresIn: '1h' });

      req.session.user = guest;
      req.session.isAuthenticated = true;
      req.session.token = token;
      req.session.isGuest = true;

      return res.redirect('/');
    }

    // 👤 Standard Username/Password Login
    const { username, password, roles } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    if (roles && roles.includes('SuperAdmin')) {
      req.session.isSuperAdmin = true;
    }

    const userDetails = await employeesService.getEmployeeByUsername(username);
    if (userDetails.length === 0) {
      req.session.error = 404;
      return res.redirect('/login');
    }

    const user = userDetails
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      req.session.error = 401;
      return res.redirect('/login');
    }

    const token = jwt.sign({ username }, 'secret_key', { expiresIn: '1h' });

    req.session.user = user;
    req.session.isAuthenticated = true;
    req.session.token = token;
    req.session.isGuest = false;

    return res.redirect('/');
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Failed to login!' });
  }
});

app.get('/token', async (req, res) => {
  const guestToken = req.query.guest_token;
  if (!guestToken) return res.redirect('/');
  const guest = {
    token: guestToken,
    created_at: new moment().format('YYYY-MM-DD HH:mm:ss'),
    expires_at: new moment().add(1, 'hours').format('YYYY-MM-DD HH:mm:ss'),
    status: 'active',
    meta: {
      ip: req.ip,
      user_agent: req.headers['user-agent'],
      origin: 'guest_account_link',
      login_time: new moment().format('YYYY-MM-DD HH:mm:ss'),
      remarks: 'Auto-login via token'
    }
  }
  console.log('Storing guest token:', guest)

  const result = await connection.storeGuestToken(guest)
  if (result) {
    const guestUser = {
      employeeid: guestToken,
      username: 'Guest_User',
      email: 'guest@example.com',
      firstname: 'Guest',
      lastname: 'User',
      middlename: '',
      extname: '',
      birthdate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      experience: {
        lists: [{
          office: 'DA - RFO7',
          division: 'GUEST',
          section: 'User',
          salary: '123456',
          status: true,
          enddate: 'present',
          position: 'Data Controller X',
          startdate: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
          employment: 'Permanent',
          arrangements: 'On-site',
        }],
      },
      contacts: JSON.stringify({
        email: 'justtest@gmail.com',
        mobile: '09913983598',
      }),
      others: JSON.stringify({
        civilstatus: 'Married',
        gender: 'Male'
      }),
      components: ['Transactions'],
      roles: JSON.stringify(['Guest'])
    }

    let { experience } = guestUser
    experience = JSON.stringify(experience)

    guestUser.experience = experience

    req.session.user = res.locals.SESSION_USER = guestUser;
    req.session.isAuthenticated = true;
    req.session.isGuest = true;

  }

  return res.redirect('/')
})

// app.get('/logout', function(req, res){
//   // destroy the user's session to log them out
//   // will be re-created next request
//   req.session.destroy(function(){
//     res.redirect('/login');
//   });
// });

app.get('/logout', async (req, res) => {
  const isGuest = req.session.isGuest;
  const guestToken = req.session.user?.employeeid;

  if (isGuest && guestToken) {
    const logoutMeta = {
      ip: req.ip,
      user_agent: req.headers['user-agent'],
      logout_time: new moment().format('YYYY-MM-DD HH:mm:ss'),
      remarks: 'Guest manually logged out'
    };

    await connection.markGuestTokenUsed({
      token: guestToken,
      status: 'used',
      expires_at: new moment().format('YYYY-MM-DD HH:mm:ss'),
      meta: JSON.stringify(logoutMeta)
    });
  }

  req.session.destroy(() => {
    res.redirect('/login');
  });
});

app.post('/verify', async (req, res) => {
  try {
    // Convert request body into JSON
    let data = JSON.stringify(req.body)
    // Retrieve data accessing the database
    // console.log(data)
    const employees = await connection.retrieveEmployee(data);
    console.log({ data, employees })
    if (employees.length != 0) {
      res.status(200).json({ message: 'Account found!', response: employees });
    } else {
      res.status(404).json({ message: 'Account not found!', response: employees });
    }

  } catch (error) {
    console.error('Unable to load data', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/register', function (req, res) {
  // res.status(200).send(req.params)
  let { username } = req.params
  let { blood_type, civil_status } = _preDefaultData

  res.render('register', {
    title: 'Sign Up',
    path: res.url
    // logonUser: user
  })
})

app.post('/register', async (req, res, next) => {
  try {
    let data = JSON.stringify(req.body)
    let { set, where } = JSON.parse(data)

    delete set.confirmPassword

    // set.password = await hashPasswordUtils(set.password)
    // set.password = JSON.stringify(set.password)

    set.password = bcrypt.hashSync(set.password, 8);
    // console.log({hashedPassword: (set.password) });
    // console.log({hashedPassword: bcrypt.hashSync('Admin123!', 8)});

    data = { set, where }

    // console.log(data)
    const register = await connection.amendEmployee(JSON.stringify(data));

    if (register.length != 0) {
      res.status(200).json({ message: 'Account is successfully register', response: register })
    } else {
      res.status(200).json({ message: 'Failed to register the account', response: register });
    }
  } catch (error) {
    console.error('There\'s issue on the REGISTRATION right now:', error);
    res.status(500).send('Internal Server Error');
  }
})

// app.post('/register/new', async (req, res) => {
//   try {
//     let data = JSON.stringify(req.body)
//     let { experience, contacts, others } = req.body
//     experience = JSON.stringify(experience)
//     contacts = JSON.stringify(contacts)
//     others = JSON.stringify(others)
//     data.experience = experience
//     data.contacts = contacts
//     data.others = others

//     console.log('New Registration Data:', data);

//     const register = await connection.postEmployees(data)
//     if (register?.affectedRows) {
//       const { employeeid } = JSON.parse(data)
//       const notif = {
//         "message": "New user was registered",
//         "link": employeeid,
//         "component": "employees",
//         // "created_at": convertDate(new Date())
//       }
//       await connection.postNotifications(JSON.stringify(notif))


//     }
//     res.status(200).json({ message: 'Account is successfully register', response: register })
//   } catch (error) {
//     console.error('There\'s issue on the system right now:', error);
//     res.status(500).send('Internal Server Error');
//   }
// })

app.post('/register/new', async (req, res) => {
  try {
    // Keep as object
    let data = { ...req.body };

    // Ensure nested fields are stringified
    data.experience = JSON.stringify(req.body.experience || {});
    data.contacts = JSON.stringify(req.body.contacts || {});
    data.others = JSON.stringify(req.body.others || {});

    console.log('New Registration Data:', data);

    // Stringify only when posting
    const register = await connection.postEmployees(JSON.stringify(data));


    if (register?.affectedRows) {
      const { employeeid } = data; // already an object
      const notif = {
        message: "New user was registered",
        link: employeeid,
        component: "employees",
      };
      await connection.postNotifications(JSON.stringify(notif));
    }



    res.status(200).json({
      message: 'Account is successfully registered',
      response: register
    });
  } catch (error) {
    console.error("There's issue on the system right now:", error);
    res.status(500).send('Internal Server Error');
  }

})

app.get('/signup', function (req, res) {
  res.render('register/signup', {
    title: 'Sign Up',
    path: res.url
    // logonUser: user
  })
})

app.post('/signup', async function (req, res) {
  try {
    const { confirmPassword, referenceid, password, ...data } = req.body

    delete confirmPassword;
    delete referenceid;

    const passwordHash = bcrypt.hashSync(password, 8);

    const register = await connection.postEmployees(JSON.stringify({ ...data, password: passwordHash, roles: ['Pending'] }))

    if (register?.affectedRows) {
      const { employeeid } = JSON.parse(data)
      const notif = {
        "message": "New user was awaiting for approval",
        "link": employeeid,
        "component": "employees",
        // "created_at": convertDate(new Date())
      }
      await connection.postNotifications(JSON.stringify(notif))

      res.redirect('/');
    }
    res.status(200).json({ message: 'Account is successfully register', response: register })
  } catch (error) {
    console.error('There\'s issue on the system right now:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/transactions', restrict, loadAllEmployees, async (req, res) => {
  const transactionsService = new Transactions(connection);

  try {
    const userId = req.session?.user?.employeeid;

    if (!userId) {
      return res.status(403).send('Unauthorized access');
    }

    const [transactions, activities] = await Promise.all([
      transactionsService.getAll(),
      activitiesService.getTransactionActivity()
    ]);

    const filteredActivity = activities.filter(activity =>
      activity.assigned_to === userId
    );

    const productIds = filteredActivity.map(activity => activity.product_id);

    const numericUserId = Number(userId);

    const safeParsePreparedBy = (value) => {
      if (value == null) return null;
      if (typeof value !== 'string') return value;
      const trimmed = value.trim();
      if (!trimmed || trimmed === 'undefined') return null;
      try {
        return JSON.parse(trimmed);
      } catch (err) {
        console.warn('Invalid JSON in prepared_by:', trimmed);
        return null;
      }
    };

    const parsedTransactions = transactions.map(txn => ({
      ...txn,
      prepared_by: safeParsePreparedBy(txn.prepared_by)
    }));

    const filteredTransactions = parsedTransactions.filter(txn =>
      txn.prepared_by?.employeeid === numericUserId || productIds.includes(txn.product_id)
    );

    const enrichedTransactions = transactions.map(scope => ({
      ...scope, // keep existing fields
      actions: addColumnActions('transactions', scope)
    }));

    const enrichedfilteredTransactions = filteredTransactions.map(scope => ({
      ...scope, // keep existing fields
      actions: addColumnActions('transactions', scope)
    }));

    if (res.locals.PROCUREMENT.currentLaw !== 'RA120092025') {
      // Log the transactions being rendered
      res.render('transactions/index', {
        title: 'Transactions',
        transactions: res.locals.isGuest() || res.locals.isSuperAdmin() ? transactions : filteredTransactions,
        moment,
        connection,
        predata: CONST_MISC,
        path: req.url,
        steps: activities.sort((a, b) => b.id - a.id),
        peso
      });
    } else {
      const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
        {
          scripts: ['/assets/js/pages/suppliers/index.js'],
          styles: [],
          innerContent: '../pages/ra12009/transactions/index',
          title: "Transactions",
          description: "List of Purchase Request",
          _datatables: res.locals.isGuest() || res.locals.isSuperAdmin() ? enrichedTransactions : enrichedfilteredTransactions,
          _steps: activities.sort((a, b) => b.id - a.id),
          ...res.locals,
        });
      // Rendered HTML
      res.status(200).send(renderedHtml)
    }

  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).send('Internal Server Error');
  }
});

// app.get('/transactions/new', restrict, loadAllFunds, async (req, res) => {

//   try {
//       // const [CURRENT_FUNDS, CONTINUING_FUNDS] = await Promise.all([
//       //   fetch('/api/sheets?sheetId=1alv_rcdABMcTuS7q5OBez9_CDboToPvmjXNRn2GI9pM&range=ALL%20CURRENT')
//       //     .then(r => r.json()),
//       //   fetch('/api/sheets?sheetId=1alv_rcdABMcTuS7q5OBez9_CDboToPvmjXNRn2GI9pM&range=ALL%20CONTINUING')
//       //     .then(r => r.json())
//       // ]);


//       res.render('transactions/new', { 
//         title: 'Create a new Transactions',
//         moment: moment,
//         // formatter: formatter,
//         predata: CONST_MISC,
//         path: req.url, 
//         transactions: null,
//         // FUNDS_ALLOCATIONS: {
//         //   CURRENT_FUNDS: CURRENT_FUNDS.data.values,
//         //   CONTINUING_FUNDS: CONTINUING_FUNDS.data.values
//         // }
//       }); // Pass the data to the template
//   } catch (error) {
//       console.error('Error fetching products:', error);
//       res.status(500).send('Internal Server Error');
//   }
// })

app.get('/transactions/new', restrict, loadAllFunds, async (req, res, next) => {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: [
          // '/assets/js/pages/ra12009/transactions.js',
          // '/assets/js/pages/transactions.js',
          // '/assets/js/components/transactions.js'
          '/assets/js/pages/purchaseRequests/addFundSource.js'
        ],
        innerContent: '../pages/ra12009/transactions/new',
        title: "Create a new Transactions",
        description: "",
        transactions: null,
        predata: CONST_MISC,
        mode: 'create',
        options: {
          buttons: [{ id: "updateTransactions", title: "Update", icon: "fa-save" }, { id: "createTransactions", title: "Create", icon: "fa-plus" },]
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    next(error);
  }
})

app.get('/transactions/scan', restrict, async (req, res) => {
  try {
    res.render('transactions/scan', {
      title: 'Scan Transaction QRCode',
      moment: moment,
      // formatter: formatter,
      predata: CONST_MISC,
      path: req.url,
      transactions: null,
    }); // Pass the data to the template
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).render('500', { title: "Internal Server Error", error });
  }
})

app.post('/transactions/new', restrict, async (req, res) => {
  try {
    // this is now a raw data
    const { assigned_to, marketScopeID, ...transactionData } = req.body;

    // console.log(fund_source)

    const transactions = await connection.postTransactions(transactionData);

    if (transactions?.affectedRows) {
      const { insertId } = transactions
      const data = {
        "message": "New transaction was created",
        "link": insertId,
        "component": "transactions",
      }
      await connection.postTransactionActivity(JSON.stringify({
        steps_number: 2,
        product_id: insertId,
        status: "pending",
        assigned_to,
      }))
      await connection.postNotifications(JSON.stringify(data))

      // Step 1: retrieve current value
      const rows = await connection.retrieveData(
        'market_scoping',
        'reference_number',
        { id: marketScopeID }
      );

      const currentRef = rows[0]?.reference_number;

      // Step 2: normalize to array
      let refArray;
      try {
        refArray = JSON.parse(currentRef);
        if (!Array.isArray(refArray)) refArray = [currentRef];
      } catch {
        refArray = [currentRef];
      }

      // Remove null, undefined, and empty string values
      refArray = refArray.filter(item => item != null && item !== "");

      // Step 3: append new insertId
      refArray.push(insertId);

      // Step 4: update back to DB
      await connection.amendData(
        'market_scoping',
        JSON.stringify({
          set: { reference_number: JSON.stringify(refArray) },
          where: { id: marketScopeID }
        })
      );

    }
    // console.log('transactions', transactions)
    res.status(201).json({ message: 'Transaction created successfully!', response: transactions });
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).render('500', { title: "Internal Server Error", error });
  }
})

// app.post('/transactions/add', restrict, async (req, res, next) => {
//   try {
//     const { assigned_to, marketScopeID, ...transactionData } = req.body;

//     console.log('before it goes to database', {data: req.body})

//     const transactions = await connection.postPurchaseRequest(transactionData);
//     if (transactions?.affectedRows) {
//       const { insertId } = transactions
//       const data = {
//         "message": "New transaction was created",
//         "link": insertId,
//         "component": "transactions",
//       }
//       await connection.postTransactionActivity(JSON.stringify({
//         steps_number: 2,
//         product_id: insertId,
//         status: "pending",
//         assigned_to,
//       }))
//       await connection.postNotifications(JSON.stringify(data))

//       // Step 1: retrieve current value
//       const rows = await connection.retrieveData(
//         'market_scoping',
//         'reference_number',
//         { id: marketScopeID }
//       );

//       const currentRef = rows[0]?.reference_number;

//       // Step 2: normalize to array
//       let refArray;
//       try {
//         refArray = JSON.parse(currentRef);
//         if (!Array.isArray(refArray)) refArray = [currentRef];
//       } catch {
//         refArray = [currentRef];
//       }

//       // Remove null, undefined, and empty string values
//       refArray = refArray.filter(item => item != null && item !== "");

//       // Step 3: append new insertId
//       refArray.push(insertId);

//       // Step 4: update back to DB
//       await connection.amendData(
//         'market_scoping',
//         JSON.stringify({
//           set: { reference_number: JSON.stringify(refArray) },
//           where: { id: marketScopeID }
//         })
//       );

//     }

//     res.status(201).json({ message: 'Purchase Request created successfully!', response: transactions });
//   } catch (error) {
//     next(error);
//   }
// })

app.patch('/transactions/update', restrict, async (req, res) => {
  try {
    let data;
    const { set, where } = req.body
    const { username } = res.locals.SESSION_USER

    set.fund_source = JSON.stringify(set.fund_source)
    set.remarks = JSON.stringify({ remarks: set.remarks })

    data = { set, where }

    const transactions = await connection.putTransactions(JSON.stringify(data));
    if (Object.keys(set).includes("amount")) {
      await connection.putRemarks(JSON.stringify({
        comment: `Add quoted amount of ${set?.amount}`,
        refid: where.product_id,
        status: 'selectedStatusValue',
        user: username,
      }))
    }
    res.status(200).json({ message: 'Transaction Successfully Updated!', response: transactions });
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(500).send('Internal Server Error');
  }
})

// this will assign to who is currently in session
app.post('/transactions/assign', async (req, res) => {
  const { transactions: rawTransactions } = req.body;
  const assigned_to = res?.locals?.SESSION_USER?.employeeid;

  try {

    const transactions = rawTransactions.replace(/^\[|\]$/g, '')
      .split(',')                // split into array
      .map(txn => txn.trim());   // trim spaces

    const results = await Promise.all(
      transactions.map(txn => connection.getTransactionByQRCode(txn))
    );

    console.log('sssssssssss', { results })

    if (results.includes(null)) {
      return res.status(400).json({ status: 400, message: 'One or more transactions not found.' });
    }

    for (const result of results) {
      const txn = result?.[0]; // Safely access RowDataPacket

      if (!txn || !txn.product_id) {
        console.warn('Invalid transaction data:', result);
        continue; // Skip this iteration
      }

      const getAllSteps = await connection.getTransactionActivityId(
        JSON.stringify({ product_id: txn.product_id })
      );

      const getCurrentStep = Array.isArray(getAllSteps) && getAllSteps.length
        ? parseInt(getAllSteps[getAllSteps.length - 1].steps_number, 10) || 0
        : 1;

      const data = {
        set: { assigned_to, updated_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss') },
        where: { status: 'pending', product_id: txn.product_id, steps_number: getCurrentStep }
      };

      // console.log('Updating transaction activity with data:', { data  } );

      await connection.updateTransactionActivity(JSON.stringify(data));
    }

    res.status(200).json({ status: 200, message: 'Transactions assigned successfully.' });

  } catch (error) {
    console.error('Error assigning transaction:', error);
    res.status(500).json({ status: 500, message: 'Error assigning transaction.' });
  }
});


app.post('/transactions/assignedto', async (req, res) => {
  try {
    const { transactions } = req.body;
    const mappedTransactions = transactions.map(txn => ({ product_id: txn.product_id }));

    const results = await Promise.all(mappedTransactions.map(async (txn) => {
      const data = {
        set: {
          assigned_to: txn.assigned_to,
        },
        where: {
          product_id: txn.product_id,
          steps_number: txn.steps_number
        }
      }

      await connection.updateTransactionActivity(JSON.stringify(data))
    }))
    console.log({ results })
    res.status(200).json({ message: 'Transaction assigned successfully.' })
  } catch (error) {
    console.error('Error assigning transaction:', error)
    res.status(500).json({ message: 'Error assigning transaction.' })
  }
})

app.put('/employees/update', restrict, async (req, res) => {
  try {
    const employee = await connection.amendEmployee(JSON.stringify(req.body))
    if (employee.length != 0) {
      res.status(200).json({ message: 'Successfully updated the Employee', response: employee })
    } else {
      res.status(200).json({ message: 'Failed to update the employee', response: employee });
    }
  } catch (error) {
    res.status(500).send({ response: error })
  }
})

app.get('/transactions/:id', restrict, async (req, res) => {
  try {
    const transid = req.params.id;

    const transactions = await connection.getTransactionById(transid);
    res.render('transactions', {
      title: 'Transactions',
      transactions: transactions,
      moment: moment,
      path: res.url
    }); // Pass the data to the template
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).send('Internal Server Error');
  }
})

// app.get('/transactions/:id/edit', restrict, async (req, res) => {
//   try {
//     const transid = req.params.id;

//     const transactions = await connection.getTransactionById(transid);
//     res.render('transactions/new', {
//       predata: CONST_MISC,

//       title: 'Transactions',
//       transactions: transactions[0],
//       moment: moment,
//       path: res.url
//     }); // Pass the data to the template
//   } catch (error) {
//     console.error('Error deleting transaction:', error);
//     res.status(500).send('Internal Server Error');
//   }
// })

app.get('/transactions/:id/edit', restrict, async (req, res) => {
  try {
    const transactions = await connection.getTransactionById(req.params.id);
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/transactions.js', '/assets/js/pages/purchaseRequests/addFundSource.js'],
        innerContent: '../pages/ra12009/transactions/new',
        title: "Update Transactions",
        description: "",
        transactions: transactions[0],
        predata: CONST_MISC,
        mode: 'update',
        options: {
          buttons: [
            { id: "updateTransactions", title: "Update", icon: "fa-save" },
            { id: "createTransactions", title: "Create", icon: "fa-plus" },
          ]
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/transactions/:id/view', restrict, isArchived, loadAllEmployees, loadAllActivities, loadAllSuppliers, async (req, res) => {
  const transactionsService = new Transactions(connection);
  try {
    const transid = req.params.id;

    const [transactions, remarks, steps, suppliers, awardedSupplier, marketScoping] = await Promise.all([
      transactionsService.getTransactionById(transid),
      remarksService.getRemarksByRefid(transid),
      activitiesService.getTransactionActivityId({ product_id: transid }),
      supplierActivitiesService.getTransactionSuppliers({ transaction_id: transid }),
      supplierActivitiesService.getAwardedSupplier(transid),
      marketScopingService.getMarketScopingByTransactionId(transid)
    ])

    const filteredActivities = res.locals.activities
      .filter(activity => activity.product_id === Number(transid));

    // expressActivityLog(filteredActivities)
    console.log({ transactions })
    if (Array.isArray(transactions) && transactions.length === 0) {
      res.render('404', {
        title: '404 Transaction Not Found',
        referer: req.referer,
        component: 'Transaction',
        steps
      });
      return;
    }

    res.render('transactions/view', {
      title: 'Transactions: Remarks',
      transactions: transactions[0],
      remarks: remarks.sort((a, b) => b.id - a.id),
      moment: moment,
      path: res.url,
      query: transid,
      steps: steps.sort((a, b) => b.id - a.id),
      _suppliers: JSON.stringify(suppliers || []),
      _awardedSupplier: JSON.stringify(awardedSupplier[0] || {}),
      _marketScopeId: JSON.stringify(marketScoping[0] || {}),

    }); // Pass the data to the template

  } catch (error) {
    console.error('Error displaying transaction:', error);
    // res.status(500).send('Internal Server Error');
    res.status(404).render('404', {
      title: "404 Page not found",
      component: "Transaction"
    });
  }
})

app.get('/transactions/:id/__print', restrict, async (req, res) => {
  try {
    const transid = req.params.id;

    const [transactions, remarks] = await Promise.all([
      connection.getTransactionById(transid),
      connection.getRemarksByRefid(transid)
    ])

    if (transactions[0]) {
      res.render('transactions/print', {
        title: "Print Tracking Sheet",
        transactions: transactions[0],
        perClassification: {},
        remarks: remarks,
        moment,
        path: req.url,
        peso, isValidJSON
      }); //
      // console.log(transactions[0])
    }
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(404).render('404');
  }
})

app.get('/transactions/:id/print', restrict, async (req, res) => {
  try {
    const [innerHTML, scopesResults, activities] = await Promise.all([
      connection.getTransactionById(req.params.id),
      connection.getMarketScopesResults({ scoping_id: req.params.id }),
      connection.getTransactionActivity()
    ]);

    console.log({ aaaaa: innerHTML[0] })

    if (!innerHTML || innerHTML.length === 0) {
      return res.status(404).render('404', {
        title: "",
      });
    }

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'custom-page.ejs'),
      {
        styles: ['/assets/css/print-transaction.css'],
        scripts: [],
        innerContent: '../pages/ra12009/transactions/print-v2',
        title: `Print Tracking Sheet #${req.params.id}`,
        description: "",
        results: { 0: innerHTML[0], 1: scopesResults[0] },
        // _datatables: tables,
        _steps: activities.sort((a, b) => b.id - a.id),
        options: {
          hideTitle: true,
          uniqueId: req.params.id
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error Viewing Market Scope:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/transactions/:id/suppliers', restrict, async (req, res) => {
  try {
    const transid = req.params.id;
    console.log('req.body', req.body)
    const results = await connection.postTransactionSuppliers(JSON.stringify({
      refid: transid,
      suppliers: req.body.suppliers,
    }))
    console.log({ results })
    if (results?.affectedRows) {
      res.status(200).json({ message: 'Suppliers successfully added to the transaction.' })
    } else {
      res.status(500).json({ message: 'Failed to add suppliers to the transaction.' })
    }
  } catch (error) {
    console.error('Error saving Transactions suppliers:', error);
    res.status(404).render('404', {
      title: "404 Page not found",
      component: "Transaction"
    });
  }
})
app.get('/transactions/:id/suppliers/award', restrict, async (req, res) => {
  try {
    const transid = req.params.id;
    const suppliers = await connection.getTransactionSuppliers({ transaction_id: transid, is_winner: 1 })
    res.status(200).json({ suppliers })
  } catch (error) {
    console.error('Error fetching Transaction suppliers:', error);
    res.status(404).render('404', {
      title: "404 Page not found",
      component: "Transaction"
    });
  }
})
app.post('/transactions/:id/suppliers/award', restrict, async (req, res) => {
  try {
    const transid = req.params.id;
    const { supplier_id } = req.body;
    console.log('Awarding supplier with ID:', supplier_id, 'for transaction ID:', transid);
    const results = await connection.awardTransactionSupplier(JSON.stringify({
      transaction_id: transid,
      supplier_id,
    }))
    console.log({ results })
    if (results?.affectedRows) {
      res.status(200).json({ message: 'Supplier successfully awarded for the transaction.' })
    } else {
      res.status(500).json({ message: 'Failed to award supplier for the transaction.' })
    }
  } catch (error) {
    console.error('Error awarding Transaction supplier:', error);
    res.status(404).render('404', {
      title: "404 Page not found",
      component: "Transaction"
    });
  }
})

app.delete('/transactions/:id/status', restrict, async (req, res) => {
  try {
    const fullname = `${res.locals.SESSION_USER.firstname} ${res.locals.SESSION_USER.lastname}`;
    const employeeid = res.locals.SESSION_USER.employeeid

    const data = {
      pr_id: req.params.id,
      previous_status: 'draft',
      new_status: 'deleted',
      // changed_by: JSON.stringify({ employeeid, name: fullname })
      changed_by: employeeid
    };

    const results = await connection.postTransactionsStatus(JSON.stringify(data))

    return results ?
      res.status(200).json({ status: 200, message: 'Transaction status successfully updated.' }) :
      res.status(500).json({ status: 500, message: 'Failed to delete the transactions.' })

  } catch (error) {
    console.error('Error updating transaction status:', error);
    res.status(500).send('Internal Server Error');
  }
})
app.delete('/transactions/:id/testing', restrict, async (req, res) => {
  try {
    const transid = req.params.id;

    let lists = await connection.hideToDisplay('transactions', transid);
    // console.log('lists', lists)
    res.status(204).send(); // No content (successful deletion)
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/remarks/:id', restrict, async (req, res) => {
  try {
    const transId = req.params.id;

    const [remarks, transactions, steps] = await Promise.all([
      connection.getRemarksByRefid(transId),
      connection.getTransactionById(transId),
      connection.getTransactionActivity()
    ]);

    console.log({ remarks, transactions })

    if (!remarks || !transactions) {
      console.warn('Missing remarks or transactions data for transId:', transId);
    }

    // const renderedHtml = await ejs.renderFile(
    //   path.join(__dirname, 'views', 'partials', 'activity-feed.ejs'),
    //   {
    //     remarks,
    //     transactions,
    //     steps: steps.sort((a, b) => b.id - a.id),
    //   }
    // );

    // res.status(200).send(renderedHtml);
    res.render('partials/activity-feed', {
      remarks,
      transactions,
      steps: steps.sort((a, b) => b.id - a.id),
    })
    // res.render(renderedHtml)
  } catch (error) {
    console.error('Error rendering EJS activity feed:', error);
    res.status(500).json({ error: 'Failed to render activity feed' });
  }

})

app.post('/remarks/new', restrict, async (req, res) => {
  try {
    const data = { ...req.body };
    const { employeeid, username } = res.locals.SESSION_USER;
    // 🚨 Trap if employeeid is missing or empty
    if (!employeeid) {
      return res.status(400).json({ message: 'Invalid or missing employee ID.' });
    }

    // Remove user from payload and attach session username
    // delete data.user;
    const updatedRemarks = { ...data };
    updatedRemarks.user = username
    updatedRemarks.date = moment().format('YYYY-MM-DD HH:mm:ss');

    // ✅ Normalize refid
    let flattenedRefIds = [];
    try {
      const parsed = JSON.parse(updatedRemarks.refid);
      flattenedRefIds = Array.isArray(parsed) ? parsed.map(String) : [Number(parsed)];
    } catch {
      flattenedRefIds = [Number(updatedRemarks.refid)];
    }

    // ✅ Attach normalized refid
    // updatedRemarks.refid = JSON.stringify(1);

    // ✅ Handle dueDate if it's a number (offset in days)
    if (typeof updatedRemarks.dueDate === 'number') {
      updatedRemarks.dueDate = moment().add(updatedRemarks.dueDate, 'days').format('YYYY-MM-DD');
    }
    if (updatedRemarks.assignedto === true) {
      updatedRemarks.assignedto = employeeid
    }

    // ✅ Post remarks
    const remarksResults = await Promise.all(
      flattenedRefIds.map(refid => {
        const remarkPayload = {
          ...updatedRemarks,
          refid,
        };
        return connection.postRemarks(JSON.stringify(remarkPayload))
          .then(result => ({ refid, result }))
          .catch(error => ({ refid, error }));
      })
    );


    // const remarks = await connection.postRemarks(JSON.stringify(updatedRemarks));

    // ✅ Get current step using first refid
    const getCurrentStep = await connection.getTransactionActivityId(
      JSON.stringify({ product_id: flattenedRefIds[0] })
    );

    const currentStepNumber = Array.isArray(getCurrentStep) && getCurrentStep.length
      ? parseInt(getCurrentStep[getCurrentStep.length - 1].steps_number, 10) || 0
      : 1;

    // ✅ Post transaction activity if assignedto is true
    if (updatedRemarks.assignedto === true) {

      const activityPayloads = flattenedRefIds.map(id => {
        const productId = parseInt(id, 10);
        if (!Number.isInteger(productId)) {
          console.warn(`Invalid product_id: ${id}`);
          return null;
        }

        return {
          status: 'pending',
          // steps_number: currentStepNumber + 1,
          steps_number: currentStepNumber,
          assigned_to: employeeid,
          product_id: productId,
          created_at: moment().format('YYYY-MM-DD HH:mm:ss'),
          created_by: username,
        };
      }).filter(Boolean); // Remove nulls

      await Promise.all(
        activityPayloads.map(payload => {
          console.log('payload', payload);
          return connection.postTransactionActivity(JSON.stringify(payload));
        })
      );
    }

    // ✅ Handle notifications if remarks were posted
    // if (remarks?.affectedRows) {
    if (remarksResults.length) {
      const handleNotification = async (id) => {
        const transactions = await connection.getTransactionById(id);
        if (!transactions?.length) {
          console.error('No transactions found for id:', id);
          return;
        }

        const { requisitioner } = transactions[0];
        // console.log('transactions:', transactions);

        const notificationPayload = {
          message: `New remark is added under ${id}!`,
          link: id,
          component: 'remarks',
          // concerning: requisitioner,
        };

        await connection.postNotifications(JSON.stringify(notificationPayload));
      };

      await Promise.all(flattenedRefIds.map(id => handleNotification(id)));

      res.status(200).json({
        message: 'New remark added successfully!',
        // response: remarks,
      });
    } else {
      res.status(200).json({ message: 'Failed to post new remark!' });
    }
  } catch (error) {
    console.error('Error adding new remark:', error);
    res.status(500).send('Error adding new remark');
  }
});

app.post('/notifications/new', restrict, async (req, res) => {
  try {
    const data = JSON.stringify(req.body)
    const results = await connection.postNotifications(data)
    res.status(201).json({ message: 'New notification is added successfully', response: results })
  } catch (error) {
    console.error('Error addding new notification on transaction:', error);
    res.status(500).send('Error addding notification on transaction:', error);
  }
})

app.post('/transcodes/new', restrict, async (req, res) => {
  try {
    const codes = await connection.updateTransactionCodes(JSON.stringify(req.body));
    res.status(201).json({ message: 'Successfully added transaction codes!', response: codes });
  } catch (error) {
    console.error('Error addding transaction codes:', error);
    res.status(500).send('Error addding transaction codes:', error);
  }
})

app.get('/employees', restrict, async (req, res) => {
  const employees = await connection.retrieveEmployee()
  // const roles = await connection.retrieveEmployeeIdsWithRole()

  if (res.locals.PROCUREMENT.currentLaw !== 'RA120092025') {

    res.render('employees/index', {
      title: 'Employees',
      employees: JSON.stringify(employees),
      // roles,
    })
  } else {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/suppliers/index.js'],
        styles: [],
        innerContent: '../pages/ra12009/employees/index',
        title: "Employees",
        description: "List of all employees including inactive or retired....",
        results: { employees },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  }
});

app.get('/employees/new', restrict, function (req, res) {
  res.render('employees/new', {
    defaultData: _preDefaultData,
    title: 'Add Employee',
    path: res.url,
    moment
  })
})

app.get('/employees/:id/profile', restrict, loadAllTransactions, async function (req, res) {
  try {
    const employee = await connection.getEmployeeById(req.params.id);
    console.log({ employee })
    if (employee.length > 0) {
      res.render('employees/profile', {
        employee: employee[0],
        title: 'Profile',
        employeeid: req.params.id,
      })
    } else {
      console.error('Employee not found!');
      res.render('404', {
        title: '404 Employee Not Found',
        referer: req.referer,
        component: 'Employee'
      });
    }
  } catch (error) {
    console.error('Error retrieving employee:', error);
    res.status(500).render('404');
  }
})

// Utility function to fetch roles and employees
async function getFormData(employeeId = null) {
  const employees = employeeId
    ? await connection.getEmployeeById(employeeId)
    : await connection.getEmployees();

  return {
    employees: employeeId ? employees[0] : employees,
  };
}

// Register Employee Route
// app.get('/employees/register', restrict, async (req, res) => {
//   try {
//     const { roles, employees } = await getFormData();
//     res.render('employees/register', {
//       title: 'Register Employee',
//       employees,
//       mode: 'register',
//     });
//   } catch (error) {
//     console.error('Error loading register form:', error);
//     res.status(500).send('Internal Server Error');
//   }
// });
app.get('/employees/register', async (req, res) => {
  try {
    const { roles, employees } = await getFormData();
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: [],
        styles: [],
        innerContent: '../pages/ra12009/employees/register',
        title: "Employees",
        description: "List of all employees including inactive or retired....",
        results: { employees },
        mode: 'register',
        options: {
          buttons: [{ id: "updateEmployee", title: "Update", icon: "fa-save" }, { id: "registerEmployee", title: "Create", icon: "fa-plus" },]
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error loading register form:', error);
    res.status(500).send('Internal Server Error');
  }
});

// Update Employee Route
// app.get('/employees/:id/update', restrict, async (req, res) => {
//   try {
//     const employeeId = req.params.id;
//     const { roles, employees } = await getFormData(employeeId);

//     res.render('employees/register', {
//       title: 'Update Employee',
//       employees,
//       mode: 'update',
//     });
//   } catch (error) {
//     console.error('Error loading update form:', error);
//     res.status(500).send('Internal Server Error');
//   }
// });

app.get('/employees/:id/update', restrict, async (req, res) => {
  try {
    console.log('Fetching data for employee ID:', req.params.id);
    const { roles, employees } = await getFormData(req.params.id);
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: [],
        styles: [],
        innerContent: '../pages/ra12009/employees/register',
        title: "Employees",
        description: "List of all employees including inactive or retired....",
        results: { employees },
        mode: 'update',
        options: {
          buttons: [{ id: "updateEmployee", title: "Update", icon: "fa-save" }, { id: "registerEmployee", title: "Create", icon: "fa-plus" },]
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error loading register form:', error);
    res.status(500).send('Internal Server Error');
  }
});

// app.delete('/employees/:id', restrict, async (req, res) => {
//   try {
//     // const transid = req.params.id;
//     // const force = req.params.force

//     const { id } = req.params

//     // let lists = await connection.hideToDisplay('employees', transid);
//     console.log({ id, force })
//     res.status(204).send(); // No content (successful deletion)
//   } catch (error) {
//     console.error('Error fetching products:', error);
//     res.status(500).send('Internal Server Error');
//   }
// })

app.get('/inventory', restrict, async function (req, res) {
  res.render('inventory/', {
    title: "Inventory"
  })
})

app.get('/qrscanner', restrict, async function (req, res) {
  res.render('scanner', {
    title: "Scan QR Code"
  })
})
app.get('/suppliers', restrict, loadAllSuppliers, async function (req, res) {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/suppliers/index.js'],
        styles: [],
        innerContent: '../pages/ra12009/suppliers/index',
        title: "List of Suppliers",
        description: "External entities or individuals that provide goods, services, or resources to an organization",
        results: {},
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})
app.get('/suppliers/:id/view', restrict, loadAllSuppliers, async function (req, res) {
  try {
    const supplier = await connection.getSuppliersById(req.params.id);
    console.log({ supplier })

    res.render('suppliers/profile', {
      title: "Suppliers",
      results: supplier[0],
    })

  } catch (error) {
    console.error('Error retrieving supplier:', error);
    res.status(500).render('404');
  }

})
app.get('/suppliers/new', restrict, async function (req, res) {
  const lastId = await connection.getLastId('suppliers');

  res.render('suppliers/new', {
    title: "Suppliers",
    lastId: lastId
  })
})
app.post('/suppliers/add', restrict, async function (req, res) {
  try {
    const {
      supplier_code,
      supplier_name,
      supplier_tin,
      contact_person,
      email,
      phone,
      address,
      status
    } = req.body;

    // Defensive: check if all fields are empty
    console.log('Received supplier data:', req.body);
    const allEmpty = [supplier_code, supplier_name, supplier_tin, contact_person, email, phone, address, status]
      .every(field => !field || field.trim() === '');

    if (allEmpty) {
      return res.status(400).json({ error: 'All fields are empty. Please provide supplier details.' });
    }

    // Insert into DB (example using MySQL with async/await)
    const result = await connection.postSuppliers(req.body);
    console.log('Supplier added with ID:', result);
    res.status(200).json({ message: 'Supplier added successfully.' });
  } catch (error) {
    console.error('Error adding supplier:', error);
    res.status(500).json({ error: 'Internal server error.' });
  }
});
// app.delete('/supplier/:id', async function (req, res) {
//   const { id } = req.params;   // capture ID from URL
//   const { name, path } = req.body; // optional extra data from body

//   console.log(`Deleting record: ${id}, name: ${name}, path: ${path}`);

//   // TODO: add your database or file deletion logic here
//   // Example: db.remove(id);

//   res.json({
//     success: true,
//     message: `Record ${id} (${name}) has been deleted.`
//   });
// })

// DOCUMENTS
app.get('/v1/documents', restrict, async function (req, res) {
  const results = await connection.getDocumentTrackerData()
  let analysisData = await connection.getDocumentTrackerAnalysis()
  let analysisDataReplies = await connection.getDocumentTrackerActivityReplies()
  // console.log(analysisData)
  analysisData = analysisData[0]
  analysisDataReplies = analysisDataReplies[0]

  res.render('documents/index', {
    title: 'Documents',
    displayData: results,
    analysis: { analysisData, analysisDataReplies },
  })
})

app.get('/documents', restrict, async function (req, res) {
  try {
    const documents = await connection.getDocumentTrackerData()

    console.log({ documents })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/dataTables-documents.js'],
        styles: [],
        innerContent: '../pages/ra12009/documents/index',
        title: "Documents",
        description: "A document published by a government agency or organization that contains official information or policies.",
        results: [documents],
        employees: [],
        options: {
        },
        ...res.locals,
      });
    // Rendered HTML
    return res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching documents:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/documents/template/newEmail', restrict, function (req, res) {
  res.render('emails/new2', {
    title: 'Template on New Email'
  })
})

app.post('/documents/create', restrict, async function (req, res) {
  try {
    const data = JSON.stringify(req.body)
    const results = await connection.createDocumentTracker(req.body)
    const activity = await connection.createDocumentTrackerActivity(JSON.stringify({
      refid: results.insertId,
      message: 'Document is created',
      created_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      created_by: res.locals.SESSION_USER.username,
    }))

    res.status(200).json({ message: 'New Document is being on Track', response: results })
  } catch (error) {
    console.error('Error addding new notification on transaction:', error);
    res.status(400).send({ message: 'Error addding notification on transaction:', response: error });
  }
})

app.post('/documents/send', restrict, async function (req, res) {
  try {
    const { subject, to, html, id, timetocomply, created_by, attachments } = req.body;
    console.log(req.body);

    const files = JSON.parse(attachments)
    const mappedAttachments = files.map(filePath => {
      return {
        filename: filePath.split('/').pop(),
        path: filePath,
      };
    });

    let mailOptions = {
      from: `"DA RFO7" <${process.env.APP_EMAIL}>`,
      to,
      subject,
      html,
      mappedAttachments,
    };

    const updateDocumentStatus = {
      set: {
        status: 'outgoing',
        updated_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
      },
      where: {
        id
      }
    }

    const createActivity = {
      refid: id,
      message: html,
      reciever: to,
      attachments: attachments,
      timetocomply: moment(timetocomply).format('YYYY-MM-DD HH:mm:ss'),
      created_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
      created_by,
    }

    let emails = to.split(', ')
    let t_username = []
    emails.forEach(email => {
      const admin = findAminByEmail(department, email)
      t_username.push(admin)
    })

    const notifications = {
      message: `New Email from ORED`,
      link: id,
      component: 'documents',
      concerning: JSON.stringify(t_username)
    }

    // Use async/await for email sending
    const info = await transporter.sendMail(mailOptions);
    const updateDocumentTrackerStatus = await connection.updateDocumentTrackerStatus(JSON.stringify(updateDocumentStatus))
    const updateDocumentTrackerActivity = await connection.createDocumentTrackerActivity(JSON.stringify(createActivity))
    const sendNotification = await connection.postNotifications(JSON.stringify(notifications))
    console.log('Email sent:', info.response);

    res.status(200).json({ message: 'Email sent successfully', response: info });

  } catch (error) {
    console.error(error);
    res.status(500).send('Failed to send email');
  }
});

app.get('/v1/documents/:id', restrict, async function (req, res) {
  try {
    const { id } = req.params
    const results = await connection.retrieveDocuments('documents', JSON.stringify(req.params))
    const activities = await connection.getDocumentTrackerActivity(JSON.stringify({ refid: id }))
    const employees = await connection.retrieveEmployee()
    if (results.length > 0) {
      const { username } = res.locals.SESSION_USER
      var { priority, created_by } = results[0]
      if (priority === 'confidential' && created_by !== username) {
        res.render('unauthorize', {
          title: "Unauthorized Access",
        })
      } else {
        res.render('documents/id', {
          title: "Document",
          displayData: results[0],
          activities: activities.sort((a, b) => b.id - a.id),
          employeesData: employees,
        })
      }
    }

  } catch (error) {
    console.error('Error on displaying the document:', error);
    res.status(404).render('404', {
      title: "Document",
      component: "Document"
    });
  }
})

app.get('/documents/:id/view', restrict, async function (req, res) {
  try {
    const { id } = req.params
    const documents = await connection.retrieveDocuments('documents', JSON.stringify({ id: id }))
    const activities = await connection.getDocumentTrackerActivity(JSON.stringify({ refid: id }))
    const employees = await connection.retrieveEmployee()

    activities.sort((a, b) => b.id - a.id);

    if (documents.length > 0) {
      const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
        {
          scripts: [],
          styles: [],
          innerContent: '../pages/ra12009/documents/view',
          title: "",
          description: "List of Market Scope Analysis Submissions",
          results: [documents, activities, employees],
          employees: [],
          options: {
            hideTitle: true,
          },
          ...res.locals,
        });
      // Rendered HTML
      return res.status(200).send(renderedHtml)
    } else {
      res.status(404).render('404', {
        title: "Document",
        component: "Document"
      });
    }

  } catch (error) {
    console.error('Display issue on the Document:', error);
    res.status(400).send({ message: 'Display issue on the Document:', response: error });
  }
})

app.post('/documents/:id/activity', restrict, async function (req, res) {
  try {
    const results = await connection.createDocumentTrackerActivity(JSON.stringify(req.body))
    res.status(200).json({ message: 'New remarks is added', response: results })
  } catch (error) {
    res.status(400).send('Error addding remarks:', error);
  }
})

app.get('/documents/:id/print', restrict, async function (req, res) {
  try {
    const { id } = req.params
    const documents = await connection.retrieveDocuments('documents', JSON.stringify({ id: id }))
    const activities = await connection.getDocumentTrackerActivity(JSON.stringify({ refid: id }))
    const employees = await connection.retrieveEmployee()
    activities.sort((a, b) => b.id - a.id);
    if (documents.length > 0) {
      res.render('documents/print', {
        title: "Print Document",
        displayData: documents[0],
        activities,
        employeesData: employees,
        moment,
      })
    }
  } catch (error) {
    console.error('Error on displaying the document:', error);
    res.status(404).render('404', {
      title: "Document",
      component: "Document"
    });
  }
})

// ENDOF DOCUMENTS

// To Be Feature
app.get('/calendar', restrict, async function (req, res) {

  res.render('documents/calendar', {
    title: 'Calendar',
  })
})


// Express route to approve a step
app.post("/approve", async (req, res) => {
  // const { trans_id: prId, steps_number:stepNumber, updated_by:approverName } = req.body;
  const { STEPS } = res.locals
  const { product_id, steps_number, updated_by, remarks } = req.body;
  const { username } = res.locals.SESSION_USER
  try {
    // console.log([trans_id, steps_number, updated_by]) 
    const data = {
      set: {
        status: 'approved',
        updated_by,
        updated_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
        remarks
      },
      where: {
        product_id,
        steps_number,
      }
    }

    const currentStepNumber = parseInt(steps_number, 10)
    const currentStepTitle = await STEPS?.__details(product_id, currentStepNumber)

    await connection.updateTransactionActivity(JSON.stringify(data))
    // io.emit('retrieveActitivities', product_id);

    await connection.postTransactionActivity(JSON.stringify({
      status: 'pending',
      product_id,
      created_at: moment(new Date()).add(1, 'minute').format('YYYY-MM-DD HH:mm:ss'),
      steps_number: parseInt(steps_number, 10) + 1,
      updated_by,
    }))

    console.log({ currentStepTitle })

    await connection.postNotifications(JSON.stringify({
      message: remarks,
      link: product_id,
      component: 'transactions',
      meta: JSON.stringify(currentStepTitle),
    }))

    res.json({ success: true, message: "Approval step advanced." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to advance approval." });
  }
});

app.post("/disapprove", async (req, res) => {
  const { product_id, steps_number, remarks, updated_by } = req.body;
  console.log('disapprove steps', { product_id, steps_number, remarks })
  try {
    const data = {
      set: {
        status: 'disapproved',
        updated_by,
        updated_at: moment(new Date()).format('YYYY-MM-DD HH:mm:ss'),
        remarks
      },
      where: {
        product_id,
        steps_number,
      }
    }
    const updateResult = await connection.updateTransactionActivity(JSON.stringify(data))

    // console.log([trans_id, steps_number + 1])
    // await connection.postTransactionActivity(JSON.stringify({
    //   status: 'pending', 
    //   product_id, 
    //   created_at: moment(new Date()).add(1, 'minute').format('YYYY-MM-DD HH:mm:ss'),
    //   steps_number: parseInt(steps_number, 10),
    //   updated_by, 
    // }))

    updateResult ? res.status(200).json({ success: true, message: "Request has been disapproved." }) : null;
    // 
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Failed to disapproved the request." });
  }
})

app.post("/return-to-step", async (req, res) => {
  const { STEPS } = res.locals;
  const {
    product_id,
    current_step_id,
    previous_step_id,
    updated_by,
    remarks = '',
  } = req.body;

  try {
    const transactions = await connection.getTransactionById(product_id);
    const transaction = transactions?.[0];
    if (!transaction) {
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }

    const returnPlan = STEPS.isbacktoPreviousStep(
      transaction,
      current_step_id,
      previous_step_id
    );
    if (!returnPlan) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid earlier approval step.",
      });
    }

    const activities = await connection.getTransactionActivityId(
      JSON.stringify({ product_id })
    );
    const pendingActivities = (Array.isArray(activities) ? activities : [])
      .filter(activity => activity.status === 'pending')
      .sort((a, b) => Number(a.id) - Number(b.id));
    const currentActivity = pendingActivities[pendingActivities.length - 1];

    if (
      !currentActivity ||
      Number(currentActivity.steps_number) !== returnPlan.resume_step_id
    ) {
      return res.status(409).json({
        success: false,
        message: "The transaction is no longer waiting at the specified current step.",
      });
    }

    const now = moment().format('YYYY-MM-DD HH:mm:ss');
    const reason = typeof remarks === 'string' && remarks.trim()
      ? ` Remarks: ${remarks.trim()}`
      : '';
    const returnMessage =
      `Returned to Step ${returnPlan.previous_step_id} (${returnPlan.previous_step.steps_title}). ` +
      `After approval, workflow resumes at Step ${returnPlan.resume_step_id} ` +
      `(${returnPlan.current_step.steps_title}).${reason}`;

    await connection.updateTransactionActivity(JSON.stringify({
      set: {
        status: 'returned',
        updated_by,
        updated_at: now,
        remarks: returnMessage,
      },
      where: { id: currentActivity.id },
    }));

    await connection.postTransactionActivity(JSON.stringify({
      status: 'pending',
      product_id,
      steps_number: returnPlan.previous_step_id,
      created_at: now,
      updated_by,
      remarks: `Returned from Step ${returnPlan.resume_step_id}; complete this step to resume the original workflow.`,
    }));

    return res.json({
      success: true,
      message: `Transaction returned to ${returnPlan.previous_step.steps_title}.`,
      previous_step_id: returnPlan.previous_step_id,
      resume_step_id: returnPlan.resume_step_id,
    });
  } catch (error) {
    console.error("Failed to return transaction to an earlier step:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to return transaction to the selected step.",
    });
  }
});

// APIs
app.route('/api/employees')
  .all(restrict)
  .get(async (req, res) => {
    const employees = await connection.retrieveEmployee();
    if (employees) return res.status(200).json({ response: employees })
    return res.status(400).json({ response: 'No Record is Found!' })
  })
app.route('/api/transactions')
  .all(restrict)
  .get(async (req, res) => {
    const transactions = await connection.retrieveTransactions();
    if (transactions) return res.status(200).json({ response: transactions })
    return res.status(400).json({ response: 'No Record is Found!' })
  })
app.route('/api/transactionsss/:id')
  .all(restrict)
  .get(async (req, res) => {
    const { id } = req.params;
    const transaction = await connection.getTransactionById(id);
    if (transaction) return res.status(200).json({ response: transaction });
    return res.status(404).json({ response: 'Transaction Not Found!' });
  });
app.route('/api/employees/:id')
  .all(restrict)
  .get(async (req, res) => {
    const { id } = req.params;
    const employees = await connection.getEmployeeById(id);

    if (!employees || employees.length === 0) {
      return res.status(400).json({ response: 'No Record is Found!' });
    }

    // Decode and sanitize each employee record
    const sanitized = employees.map(emp => {
      const {
        password, // omit
        experience,
        contacts,
        others,
        components,
        roles,
        ...rest
      } = emp;

      return {
        ...rest,
        experience: JSON.parse(experience || '{}'),
        contacts: JSON.parse(contacts || '{}'),
        others: JSON.parse(others || '{}'),
        components: JSON.parse(components || '[]'),
        roles: JSON.parse(roles || '[]')
      };
    });

    return res.status(200).json({ response: sanitized });
  });
app.route('/api/documents/:id')
  .all(restrict)
  .get(async (req, res) => {
    const { id } = req.params;
    // First check the id
    const results = await connection.getDocumentTrackerID(id)
    const { created_at } = JSON.parse(results)
    // Then, validate the creation date

    return res.status(400).json({ response: JSON.parse(results) });
  });

app.route('/api/qrcode/:id')
  // .all(restrict)
  .get(async (req, res) => {
    const { id } = req.params

    let results = await connection.getTransactionByQRCode(id)

    if (results.length > 0) {
      results = JSON.stringify(results[0])
      return res.status(200).json({ response: JSON.parse(results), component: 'transactions' });
    } else {
      results = await connection.getDocumentTrackerID(id)
      if (results.length > 0) {
        return res.status(200).json({ response: JSON.parse(results), component: 'documents' });
      }
    }

    return res.status(400).json({ response: 'No data related to the QR Code', component: false });
  })

app.route('/api/allocatedFunds')
  .all(restrict)
  .get(async (req, res) => {
    try {
      const result = await syncAllFunds(); // fetch from Google Sheets and upsert DB
      console.log('Funds sync result:', result);
      res.json({ success: true, lastUpdated: result.lastUpdated });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to sync funds' });
    }
  })

// SETTINGS page
// Status: Super Admin only, restrict to access
app.get('/settings', restrict, async (req, res) => {
  try {
    if (!res.locals.isSuperAdmin()) {
      return res.status(404).render('unauthorized', {
        title: 'Page Not Found',
        component: 'Page'
      });
    }

    const [settings, executives, divisions] = await Promise.all([connection.getSettings(), connection.getOffice(1), connection.getOffice()])

    const mappedSettings = {};
    settings.forEach(row => {
      mappedSettings[row.key_name] = row.value;
    });

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/settings.js', '/assets/vendor/sortablejs@1.15.0/Sortable.min.js'],
        styles: ['/assets/css/pages/settings.css'],
        innerContent: '../pages/ra12009/settings',
        title: "Site Settings",
        description: "A centralized hub in an app, website, or software where users can view and change their personal preferences, account details, and system configurations. It lets people customize how a platform looks, behaves, and protects their data.",
        settings: [mappedSettings, executives, divisions],
        employees: [],
        options: {
          hideTitle: false,
          hideFooter: true,
        },
        ...res.locals,
      });
    // Rendered HTML
    return res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/settings', restrict, async function (req, res) {
  try {
    const settingsData = req.body
    const values = settingsData.map(item => [item.key_name, item.key_value, 'string', null, 1]);

    console.log('Settings data to be saved:', values);

    const results = await connection.postSettings(values)
    res.status(200).json({ message: 'Settings updated!', response: results, success: true })
  } catch (error) {
    res.status(400).json({ message: `Error saving settings: ${error}`, response: {}, success: false });
  }
})

app.post('/funds_source', restrict, async function (req, res) {
  try {
    const { source_code } = req.body;

    if (!source_code) {
      return res.status(400).json({
        message: 'Source code is required.',
        success: false
      });
    }

    // Pass parameter into your DB function
    const funds = await connection.getFunds(source_code);
    // console.log('Funds retrieved:', {source_code, funds});
    // Send back the result
    return res.status(200).json({
      message: 'Funds retrieved successfully.',
      response: funds,
      success: true
    });

  } catch (error) {
    console.error("Error saving fund source:", error);
    res.status(400).json({
      message: `Error saving fund source: ${error}`,
      response: {},
      success: false
    });
  }
});

// DEMO
app.get('/forms/forms.html', restrict, function (req, res) {
  res.redirect('/demo/forms/forms.html');
});
app.get('/request', function (req, res) {
  res.render('request', {
    title: "Request",
    path: res.path,
  })
})


app.get('/media', (req, res) => {
  const mediaDir = path.join(__dirname, 'uploads');

  fs.readdir(mediaDir, (err, files) => {
    if (err) return res.status(500).send('Error reading media folder');

    const fileData = files.map(file => {
      const filePath = path.join(mediaDir, file);
      const stats = fs.statSync(filePath);
      const ext = path.extname(file).slice(1);
      return {
        name: file,
        size: (stats.size / 1024).toFixed(2) + ' KB', // or use MB if preferred
        type: ext || 'unknown'
      };
    });

    res.render('media', {
      title: 'Media Gallery',
      files: fileData,
      basePath: '/uploads'
    });
  });
});

app.get('/charts/distributions', (req, res) => {
  res.render('charts/distributions', {
    title: 'Charts - Distributions'
  });
});

app.get('/purchaseOrders', restrict, loadAllActivities, async (req, res) => {
  try {

    const [transactions, activities] = await Promise.all([
      transactionsService.getAll(),
      activitiesService.getAll()
    ]);

    // const filterActivities = activities?.filter(activity => activity.status == 'pending');
    const filterTransactionActivitiesSVP = activities?.filter(activity => activity.steps_number >= 13);
    const filterTransactionActivitiesPublicBidding = activities?.filter(activity => activity.steps_number >= 10)

    const mapActivitiesSVP = filterTransactionActivitiesSVP?.map(activity => {
      return activity.product_id
    })

    const mapActivitiesPublicBidding = filterTransactionActivitiesPublicBidding?.map(activity => {
      return activity.product_id
    })

    const activitiesSVP_PublicBidding = [...mapActivitiesSVP, ...mapActivitiesPublicBidding];
    console.log(activitiesSVP_PublicBidding)

    const filterTransactions = transactions?.filter(transaction => activitiesSVP_PublicBidding.includes(transaction.product_id))

    // console.log({ mapActivities, filterTransactions })
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/dataTables.js', '/assets/js/pages/purchaseOrders/index.js'], // look for assets/js/misc.js
        styles: [],
        innerContent: '../pages/purchaseOrders/index',
        title: "Create a Purchase Orders",
        description: "Description here.. as.",
        _datatables: filterTransactions,
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
});

app.get('/purchaseOrders/:id/create', loadAllSuppliers, async (req, res) => {
  try {

    const product_id = req.params.id
    const purchaseOrder = await connection.getPurchaseOrders({ pr_id: product_id })
    const getSupplierWinner = await connection.getTransactionSuppliers({ transaction_id: product_id, is_winner: 1 })


    const { SUPPLIERS } = res.locals
    const filterSupplier = SUPPLIERS.filter(txn => txn.id === getSupplierWinner[0]?.supplier_id)

    const purchaseRequest = await connection.getTransactionById(product_id)

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/purchaseOrders/addProduct.js'], // look for assets/js/misc.js
        styles: [],
        innerContent: '../pages/purchaseOrders/create',
        title: "Purchase Orders",
        results: [purchaseRequest, purchaseOrder, getSupplierWinner, filterSupplier],
        description: "Description here...",
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)

  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/purchaseOrders/:id/view', loadAllSuppliers, async (req, res) => {
  try {

    const product_id = req.params.id
    const getSupplierWinner = await supplierActivitiesService.getTransactionSuppliers({ transaction_id: product_id, is_winner: 1 })

    const { SUPPLIERS } = res.locals
    const filterSupplier = SUPPLIERS.filter(txn => txn.id === getSupplierWinner[0].supplier_id)


    const [purchaseRequest, purchaseOrders, purchaseRequestActivities] = await Promise.all([
      transactionsService.getById(product_id),
      purchaseOrdersService.getPurchaseOrders({ pr_id: product_id }),
      activitiesService.getActivityById({ product_id }),

    ])

    let purchaseOrderProducts = [];
    if (purchaseOrders.length > 0) {
      console.log('Fetching products for PO:', purchaseOrders[0].po_number);
      purchaseOrderProducts = await purchaseOrderProductsService.getPurchaseOrderProducts({
        po_number: purchaseOrders[0].po_number
      });
      console.log('Products result:', purchaseOrderProducts);
    } else {
      console.warn('No purchase orders found for product_id:', product_id);
    }

    const sortPurchaseRequestActivities = purchaseRequestActivities.sort((a, b) => b.id - a.id)

    console.log({ sortPurchaseRequestActivities })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/purchaseOrders/addProduct.js'], // look for assets/js/misc.js
        styles: ['/assets/css/pages/purchaseOrders.css'],
        innerContent: '../pages/purchaseOrders/view',
        title: `Purchase Order - ${product_id}`,
        results: [purchaseOrders, getSupplierWinner, filterSupplier, purchaseRequest, sortPurchaseRequestActivities, purchaseOrderProducts],
        description: "Description here...",
        options: {
          hideTitle: true,
        },
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)

  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/purchaseOrders/create', async (req, res) => {
  try {
    const { product, unit, quantity, unit_price, ...purchaseOrder } = req.body;

    // ✅ Validate PO data
    if (!purchaseOrder || Object.keys(purchaseOrder).length === 0) {
      return res.status(400).json({ message: 'Purchase Order data is required!' });
    }

    // ✅ Check if PO already exists
    const existingPO = await connection.getPurchaseOrders({ po_number: purchaseOrder.po_number });
    if (existingPO && existingPO.length > 0) {
      // return res.status(409).json({ message: 'Purchase Order already exists!' });
    }

    // ✅ Build product line items
    const perProduct = product.map((item, index) => ({
      po_number: purchaseOrder.po_number,
      description: item,
      unit: unit[index],
      quantity: quantity[index],
      unit_price: unit_price[index],
    }));

    console.log({ purchaseOrder, perProduct });

    // ✅ Create PO header
    if (!existingPO || existingPO.length === 0) {
      const createPO = await connection.postPurchaseOrders(purchaseOrder);
      if (!createPO) {
        return res.status(500).json({ message: 'Failed to create Purchase Order!' });
      }
    }

    // ✅ Create PO products
    const createPOProducts = await connection.postPurchaseOrderProducts(perProduct);
    if (!createPOProducts) {
      return res.status(500).json({ message: 'Failed to create Purchase Order products!' });
    }

    // ✅ Redirect after success
    res.redirect('/purchaseOrders');
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }

})

app.post('/purchaseOrders/:code/products/:productId', async (req, res) => {
  try {
    const { code, productId } = req.params;

    const updateData = {
      set: {

      },
      where: {
        id: productId,
        po_number: code,
      }
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
})

app.get('/api/disbursementVouchers/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const disbursementVoucher = await connection.getDisbursementVouchers({ dv_number: code });

    if (!disbursementVoucher || disbursementVoucher.length === 0) {
      return res.status(404).json({ message: 'Disbursement Voucher not found!' });
    }
    res.status(200).json(disbursementVoucher);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
})

app.get('/disbursementVouchers', loadAllActivities, loadAllPurchaseOrders, async (req, res) => {
  try {

    const [transactions, activities] = await Promise.all([
      connection.getTransactions(),
      connection.getActivities()
    ]);

    // const filterActivities = activities?.filter(activity => activity.status == 'pending');
    const filterTransactionActivitiesSVP = activities?.filter(activity => activity.steps_number >= 26);
    const filterTransactionActivitiesPublicBidding = activities?.filter(activity => activity.steps_number >= 22)

    const mapActivitiesSVP = filterTransactionActivitiesSVP?.map(activity => {
      return activity.product_id
    })

    const mapActivitiesPublicBidding = filterTransactionActivitiesPublicBidding?.map(activity => {
      return activity.product_id
    })

    const activitiesSVP_PublicBidding = [...mapActivitiesSVP, ...mapActivitiesPublicBidding];
    console.log(activitiesSVP_PublicBidding)

    const filterTransactions = transactions?.filter(transaction => activitiesSVP_PublicBidding.includes(transaction.product_id))

    const { STEPS } = res

    // console.log({ mapActivities, filterTransactions })
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/dataTables.js', '/assets/js/pages/disbursementVouchers/index.js'], // this is dataTablesjs
        styles: [],
        innerContent: '../pages/disbursementVouchers/index',
        title: "Disburement Vouchers",
        description: "An official financial form used by government agencies to authorize and record the payment of public funds for legal obligations.",
        _datatables: filterTransactions,
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/disbursementVouchers/:code/view', loadAllActivities, loadAllSuppliers, async (req, res) => {
  try {
    const { code } = req.params;

    const [purchaseRequest, purchaseOrder, supplierWinner] = await Promise.all([
      connection.getPurchaseRequests({ product_id: Number(code.slice(-4)) }),
      connection.getPurchaseOrders({ pr_id: Number(code.slice(-4)) }),
      connection.getTransactionSuppliers({ transaction_id: Number(code.slice(-4)), is_winner: 1 }),
    ]);

    const disbursementVouchersAcitivity = await connection.getDisbursementVouchersActivity({ dv_number: code })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/disbursementVouchers/createVoucher.js'], // look for assets/js/misc.js
        styles: [],
        innerContent: '../pages/disbursementVouchers/view',
        title: "Disburement Vouchers",
        description: `Description here...`,
        results: [purchaseRequest, purchaseOrder, supplierWinner, disbursementVouchersAcitivity],
        ...res.locals,
        options: {
          hideTitle: true,
        },
        notify: {
          success: req.flash('success'),
          error: req.flash('error'),
          info: req.flash('info'),
          warning: req.flash('warning'),
        }
      });

    // req.flash('info', 'You are now viewing the details of the disbursement voucher. Please proceed with caution when updating the information on this page.');
    // Rendered HTML
    res.status(200).send(renderedHtml)

  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/disbursementVouchers/:code/create', loadAllActivities, async (req, res) => {
  const { code } = req.params;
  try {
    const { ref_number, dv_number, pr_number, po_code, supplier_code, amount, particulars, status } = req.body;

    const results = await connection.postDisbursementVouchers({
      dv_number,
      pr_number,
      po_code,
      supplier_code,
      amount,
      particulars,
      status,
      dv_date: moment(new Date()).format('YYYY-MM-DD'),
      created_by: res.locals.SESSION_USER.username,
      updated_by: res.locals.SESSION_USER.username,
    });

    await connection.postDisbursementVouchersActivity({
      dv_number,
      step_id: 1,
      step_title: 'Voucher Preparation',
      stage: 'voucher_preparation',
      status: 'Completed',
      created_by: res.locals.SESSION_USER.username,
      updated_by: res.locals.SESSION_USER.username,
    })

    const { STEPS, activities: ACTIVITIES } = res.locals;
    const sortActivities = ACTIVITIES.sort((a, b) => b.id - a.id).filter(activity => activity.product_id === ref_number);
    const current_step = STEPS.getCurrentStep(sortActivities, ref_number);

    const current_step_number = current_step?.steps_number
    const current_step_title = getTitleByTransaction(row, current_step_number)

    // await approveTransaction({ 
    //   product_id: ref_number, 
    //   steps_number: current_step, 
    //   updated_by: res.locals.SESSION_USER.username, 
    //   remarks: 'Auto-approved', 
    //   username: res.locals.SESSION_USER.username, 
    //   connection, io 
    // });

    req.flash('success', 'Disbursement voucher created successfully!');
    res.redirect(`/disbursementVouchers/${code}/view`);
  } catch (error) {
    console.error('Error creating disbursement voucher:', error);
    req.flash('error', 'Failed to save disbursement voucher.');
    // res.status(500).json({ message: 'Failed to create disbursement voucher', error: error.message });
    res.redirect(`/disbursementVouchers/${code}/view`);

  }
})

app.patch('/disbursementVouchers/:code/update', async (req, res) => {
  try {
    const { code } = req.params;
    const { dv_number, po_code, supplier_code, amount, particulars, status } = req.body;
  } catch (error) {
    console.error('Error updating disbursement voucher:', error);
    req.flash('error', 'Failed to update disbursement voucher.');
    res.status(500).json({ message: 'Failed to update disbursement voucher', error: error.message });
  }
})

app.get('/checkPayments', loadAllActivities, loadAllPurchaseOrders, async (req, res) => {
  try {

    const [transactions, activities] = await Promise.all([
      connection.getTransactions(),
      connection.getActivities()
    ]);

    // const filterActivities = activities?.filter(activity => activity.status == 'pending');
    const filterTransactionActivitiesSVP = activities?.filter(activity => activity.steps_number >= 31);
    const filterTransactionActivitiesPublicBidding = activities?.filter(activity => activity.steps_number >= 26)

    const mapActivitiesSVP = filterTransactionActivitiesSVP?.map(activity => {
      return activity.product_id
    })

    const mapActivitiesPublicBidding = filterTransactionActivitiesPublicBidding?.map(activity => {
      return activity.product_id
    })

    const activitiesSVP_PublicBidding = [...mapActivitiesSVP, ...mapActivitiesPublicBidding];
    console.log(activitiesSVP_PublicBidding)

    const filterTransactions = transactions?.filter(transaction => activitiesSVP_PublicBidding.includes(transaction.product_id))

    const { STEPS } = res

    // console.log({ mapActivities, filterTransactions })
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/dataTables.js'], // this is dataTablesjs
        styles: [],
        innerContent: '../pages/checkPayments/index',
        title: "Check Payments",
        description: "A written order directing a bank to pay a specific amount from the payer's account to a named recipient—a payment method that remains surprisingly common in B2B transactions despite the rise of digital alternatives.",
        _datatables: filterTransactions,
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/allocatedFunds/current', loadAllFunds, async (req, res) => {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/allocatedFunds.js'], // this is dataTablesjs
        styles: [],
        innerContent: '../pages/allocatedFunds/lists',
        title: "Current Allocated Funds",
        description: "Refer to money that has been specifically set aside or designated for a particular purpose or project. In a budgeting or accounting context, \"current allocated funds\" represents the remaining, unspent balance available for that designated use at this exact point in time.",
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/allocatedFunds', loadAllFunds, async (req, res) => {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/vendor/dataTables/rowGroup.dataTables.min.js', '/assets/js/pages/ra12009/allocatedFunds.js'], // this is dataTablesjs
        styles: ['/assets/css/pages/allocatedFunds.css'],
        innerContent: '../pages/allocatedFunds/lists-v2',
        title: "Allocated Funds",
        description: "Allocated funds are financial resources set aside, assigned, or distributed for a specific purpose, project, or recipient.",
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.get('/allocatedFunds/earmarked', loadAllFunds, async (req, res) => {
  try {
    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'page.ejs'),
      {
        scripts: ['/assets/js/pages/ra12009/allocatedFunds.js'], // this is dataTablesjs
        styles: [],
        innerContent: '../pages/allocatedFunds/lists',
        title: "Earmarked Funds",
        description: "Specific pools of money set aside by a government, corporation, or organization for a strictly designated purpose, meaning they cannot be used for general operating expenses.",
        ...res.locals,
      });
    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error fetching page template:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.delete('/:path/:id', async (req, res) => {
  const { path, id } = req.params;

  try {
    // Map path to actual table name
    const tableMap = {
      suppliers: 'suppliers',
      employees: 'employees',
      transid: 'transid'
    };

    const table = tableMap[path];

    console.log(table)

    if (!table) {
      return res.status(400).json({ error: 'Invalid path' });
    }

    // Example SQL deletion (using parameterized query)
    // await db.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
    await connection.archive(table, id)

    res.json({
      success: true,
      message: `/${path} record with ID ${id} deleted`
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/trackActivity', loadAllActivities, async (req, res) => {
  try {
    let innerHTML = [];
    let activities = [];
    let remarks = [];
    let huhusalan = [];
    let transid = 0;


    if (req?.query) {
      const { prnumber, trackActivity } = req.query;
      const getTransactionDetails = await connection.getTransactionByQRCode(prnumber);
      transid = getTransactionDetails[0]?.product_id || 0;


      // console.log('Fetching activity for QR code ID:', req.query);
      [innerHTML, huhunsalan, remarks, activities] = await Promise.all([
        connection.getTransactionByQRCode(prnumber),
        connection.getTransactionActivity(),
        connection.getRemarksByRefid(transid),
        connection.getTransactionActivityId(JSON.stringify({ product_id: transid })),
      ]);
    }

    // console.log({ transid, huhunsalan })

    const renderedHtml = await ejs.renderFile(path.join(__dirname, 'views', 'fullwidth-col-2.ejs'),
      {
        styles: ['/assets/css/login.css', '/assets/css/pages/trackActivity.css'],
        scripts: ['/assets/js/pages/trackActivity.js'],
        innerContent: ['../pages/activities/index', '../pages/activities/form'],
        title: "Recent Activities",
        description: "",
        results: { 0: innerHTML[0], 1: activities, 2: huhunsalan[0], 3: remarks[0] },
        options: {
          hideTitle: true,
          uniqueId: req.params.id
        },
        ...res.locals,
      });

    // Rendered HTML
    res.status(200).send(renderedHtml)
  } catch (error) {
    console.error('Error Viewing Market Scope:', error);
    res.status(500).send('Internal Server Error');
  }
})

app.post('/trackActivity', async (req, res) => {
  try {
    const { prnumber } = req.body;

    console.log('Fetching activity for PR number:', prnumber);
    if (!prnumber) {
      return res.status(400).json({ error: 'PR number is required' });
    }

    const [innerHTML, activities] = await Promise.all([
      connection.getTransactionByQRCode(prnumber),
      connection.getTransactionActivity()
    ]);

    if (!innerHTML || innerHTML.length === 0) {
      return res.status(404).render('404', { title: 'Page Not Found' });
    }

    const renderedHtml = await ejs.renderFile(
      path.join(__dirname, 'views', 'fullwidth-col-2.ejs'),
      {
        styles: ['/assets/css/login.css', '/assets/css/pages/trackActivity.css'],
        scripts: ['/assets/js/pages/trackActivity.js'],
        innerContent: ['../pages/activities/index', '../pages/activities/form'],
        title: "Recent Activities",
        description: "",
        results: { 0: innerHTML[0], 1: activities },
        options: {
          hideTitle: true,
          uniqueId: prnumber
        },
        ...res.locals,
      }
    );

    res.status(200).send(renderedHtml);
  } catch (error) {
    console.error('Error Viewing Market Scope:', error);
    res.status(500).send('Internal Server Error');
  }
});


// app.use(async function (req, res, next) {
//   res.status(404).render('404', {
//     title: 'Page not Found',
//     component: 'Page'
//   });
//   next()
// })

// 404 Not Found
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

// 500 Internal Server Error
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  res.status(500).render('500', {
    title: "Internal Server Error",
    error: err
  });
});

// STARTING ON ExpressJS
// const server = http.createServer(app, (req, res) => {
//   // Get the protocol (http or https)
//   const protocol = req.connection.encrypted ? 'https://' : 'http://';

//   // Get the host (hostname and port)
//   const host = req.headers.host;

//   // Get the request URL
//   const url = req.url;

//   // Construct the full URL
//   const fullUrl = `${protocol}${host}${url}`;

//   // Send the full URL as a response
//   res.writeHead(200, { 'Content-Type': 'text/plain' });
//   res.end(`Full URL: ${fullUrl}\n`);
//   console.log(fullUrl)
// });





// io.on('connection', (socket)=>{
//   console.log('a user connected', socket.id)
// })

// ENDOF ExpressJS
server.on('error', (err) => {
  console.error('Server error:', err);
});

async function startServer() {
  try {
    await connection.connect({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE || 'procurementtracker',
      charset: 'utf8mb4'
    });
  } catch (err) {
    console.error('Failed to initialize database connection:', err);
    process.exit(1);
  }

  server.listen(SERVER_PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${SERVER_PORT}. Database: ${process.env.DB_DATABASE} `);
  });
}

startServer();
