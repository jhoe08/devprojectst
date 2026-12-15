const db = require('./connection');
const Employees = require('./Employees');
const Transactions = require('./Transactions');
const Activities = require('./Activities');
const MarketScoping = require('./MarketScoping');
const MarketScopingResults = require('./MarketScopingResults');
const Notifications = require('./Notifications');
const Suppliers = require('./Suppliers');
const SupplierActivities = require('./SupplierActivities');
const Settings = require('./Settings');
const Remarks = require('./Remarks');
const PurchaseOrders = require('./PurchaseOrders');
const PurchaseOrderProducts = require('./PurchaseOrderProducts');
const DisbursementVouchers = require('./DisbursementVouchers');
const DisbursementVoucherActivities = require('./DisbursementVoucherActivities');
const Documents = require('./Documents');
const DocumentActivities = require('./DocumentActivities');
const GuestTokens = require('./GuestTokens');
const Roles = require('./Roles');
const ExecutiveOffices = require('./ExecutiveOffices');
const Departments = require('./Departments');
const Discarding = require('./Discarding');
const TransactionStatusHistory = require('./TransactionStatusHistory');
const TableAccess = require('./TableAccess');

const employees = new Employees(db);
const transactions = new Transactions(db);
const activities = new Activities(db);
const marketScoping = new MarketScoping(db);
const marketScopingResults = new MarketScopingResults(db);
const notifications = new Notifications(db);
const suppliers = new Suppliers(db);
const supplierActivities = new SupplierActivities(db);
const settings = new Settings(db);
const remarks = new Remarks(db);
const purchaseOrders = new PurchaseOrders(db);
const purchaseOrderProducts = new PurchaseOrderProducts(db);
const disbursementVouchers = new DisbursementVouchers(db);
const disbursementVoucherActivities = new DisbursementVoucherActivities(db);
const documents = new Documents(db);
const documentActivities = new DocumentActivities(db);
const guestTokens = new GuestTokens(db);
const roles = new Roles(db);
const executiveOffices = new ExecutiveOffices(db);
const departments = new Departments(db);
const discarding = new Discarding(db);
const statusHistory = new TransactionStatusHistory(db);
const tableAccess = new TableAccess(db);

module.exports = {
    connect: config => db.connect(config),
    disconnect: () => db.disconnect(),
    query: (sql, values) => db.query(sql, values),
    executeQuery: (sql, values) => db.executeQuery(sql, values),

    getEmployees: filters => employees.getEmployees(filters),
    getEmployeeById: id => employees.getEmployeeById(id),
    getEmployeeByUsername: username => employees.getEmployeeByUsername(username),
    getEmployeesUnderSameDivision: id => employees.getEmployeesUnderSameDivision(id),
    retrieveEmployee: filters => employees.retrieveEmployee(filters),
    retrieveEmployeeByUsername: username => employees.retrieveEmployeeByUsername(username),
    amendEmployee: data => employees.amendEmployee(data),
    postEmployees: data => employees.postEmployees(data),

    getTransactions: filters => transactions.getTransactions(filters),
    retrieveTransactions: filters => transactions.getTransactions(filters),
    getTransactionById: id => transactions.getTransactionById(id),
    getTransactionByQRCode: value => transactions.getTransactionByQRCode(value),
    getPurchaseRequests: filters => transactions.getPurchaseRequests(filters),
    postTransactions: data => transactions.postTransactions(data),
    putTransactions: data => transactions.putTransactions(data),
    updateTransactionCodes: data => transactions.updateTransactionCodes(data),

    getActivities: filters => activities.getActivities(filters),
    getTransactionActivity: filters => activities.getTransactionActivity(filters),
    getTransactionActivityId: filters => activities.getTransactionActivityId(filters),
    postTransactionActivity: data => activities.postTransactionActivity(data),
    updateTransactionActivity: data => activities.updateTransactionActivity(data),
    postTransactionsStatus: data => statusHistory.getByTransition(data),
    postNotifications: data => notifications.postNotifications(data),

    getRemarks: filters => remarks.getRemarks(filters),
    getRemarksByRefid: id => remarks.getRemarksByRefid(id),
    postRemarks: data => remarks.postRemarks(data),
    putRemarks: data => remarks.putRemarks(data),
    createRemarks: (message, user) => remarks.createRemarks(message, user),

    getMarketScopes: filters => marketScoping.getMarketScopes(filters),
    getMarketScopingByTransactionId: id => marketScoping.getMarketScopingByTransactionId(id),
    postMarketScope: data => marketScoping.postMarketScope(data),
    getMarketScopesResults: filters => marketScopingResults.getMarketScopesResults(filters),
    postMarketScopeResults: data => marketScopingResults.postMarketScopeResults(data),
    archiveMarketScopes: id => marketScoping.archive(id),

    getSuppliers: filters => suppliers.getSuppliers(filters),
    getSuppliersById: id => suppliers.getSuppliersById(id),
    postSuppliers: data => suppliers.postSuppliers(data),
    postTransactionSuppliers: data => supplierActivities.postTransactionSuppliers(data),
    getTransactionSuppliers: filters => supplierActivities.getTransactionSuppliers(filters),
    awardTransactionSupplier: data => supplierActivities.awardTransactionSupplier(data),
    getAwardedSupplier: id => supplierActivities.getAwardedSupplier(id),

    getSettingByKey: key => settings.getSettingByKey(key),
    getSettings: () => settings.getSettings(),
    postSettingsByKey: (...args) => settings.postSettingsByKey(...args),
    postSettings: values => settings.postSettings(values),
    getFunds: source => settings.getFunds(source),

    getPurchaseOrders: filters => purchaseOrders.getPurchaseOrders(filters),
    postPurchaseOrders: data => purchaseOrders.postPurchaseOrders(data),
    getPurchaseOrderProducts: filters => purchaseOrderProducts.getPurchaseOrderProducts(filters),
    postPurchaseOrderProducts: rows => purchaseOrderProducts.postPurchaseOrderProducts(rows),
    getDisbursementVouchers: filters => disbursementVouchers.getDisbursementVouchers(filters),
    postDisbursementVouchers: data => disbursementVouchers.postDisbursementVouchers(data),
    getDisbursementVouchersActivity: filters => disbursementVoucherActivities.getDisbursementVouchersActivity(filters),
    postDisbursementVouchersActivity: data => disbursementVoucherActivities.postDisbursementVouchersActivity(data),

    getDocumentTrackerData: filters => documents.getDocumentTrackerData(filters),
    createDocumentTracker: data => documents.createDocumentTracker(data),
    updateDocumentTrackerStatus: data => documents.updateDocumentTrackerStatus(data),
    getDocumentTrackerAnalysis: () => documents.getDocumentTrackerAnalysis(),
    getDocumentTrackerID: value => documents.getDocumentTrackerID(value),
    getDocumentTrackerActivityReplies: () => documentActivities.getDocumentTrackerActivityReplies(),
    getDocumentTrackerActivity: filters => documentActivities.getDocumentTrackerActivity(filters),
    createDocumentTrackerActivity: data => documentActivities.createDocumentTrackerActivity(data),
    retrieveDocuments: (table, filters) => tableAccess.getDataById(table, filters),

    findGuestToken: token => guestTokens.findGuestToken(token),
    storeGuestToken: data => guestTokens.storeGuestToken(data),
    markGuestTokenUsed: data => guestTokens.markGuestTokenUsed(data),
    getRoles: () => roles.getRoles(),
    getCurrentUserRole: (...args) => roles.getCurrentUserRole(...args),
    getOffice: async (id, filters) => {
        const repository = id ? executiveOffices : departments;
        return repository.getAll(filters);
    },
    getListOfDiscarded: component => discarding.getListOfDiscarded(component),
    hideToDisplay: (component, id) => discarding.hideToDisplay(component, id),

    retrieveData: (table, columns, filters) => tableAccess.retrieveData(table, columns, filters),
    getData: table => tableAccess.getData(table),
    getDataById: (table, filters) => tableAccess.getDataById(table, filters),
    amendData: (table, data) => tableAccess.amendData(table, data),
    getLastId: table => tableAccess.getLastId(table),
    archive: (table, id) => tableAccess.archive(table, id),

    employees,
    transactions,
    activities,
    marketScoping,
    marketScopingResults,
    notifications,
    suppliers,
    supplierActivities,
    settings,
    remarks,
    purchaseOrders,
    purchaseOrderProducts,
    disbursementVouchers,
    disbursementVoucherActivities,
    documents,
    documentActivities,
    guestTokens,
    roles,
    tableAccess,
    db
};
