// Mysql connection configuration
let mysql = require('mysql');
let moment = require('moment')
const misc = require("./misc")
const { newResponsiblePersonAtStages } = require("./const/stages")
const { isValidJSON } = require("./utils");

let prefix = 'procurementtracker'
const tables = {
  employee: 'employees',
  transaction: 'transid',
  // transaction: 'transid',
  transaction_activity: 'transid_activity',
  transaction_status: 'transid_status_history',
  remark: 'remarks',
  document: 'documents',
  notification: 'notifications',
  suppliers: 'suppliers',
  settings: 'settings',
  market_scope: 'market_scoping',
  market_scope_results: 'market_scoping_results',
  executives: 'executive_offices',
  divisions: 'departments'
}
const TEST_UNIT = process.env.TEST_UNIT

var connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE || prefix,
  charset: "utf8mb4",
});
// TEST
prefix = process.env.DB_DATABASE;

connection.connect(err => {
  if (err) {
    console.error('Connection failed:', err.message);
    return;
  }
  console.log('Connected to database.');
});

function convertDate(date, hours) {
  return moment(date)
    .add(hours, TEST_UNIT)
    .format("YYYY-MM-DD HH:MM:ss");
}

function isEmpty(value) {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string' && value.trim() === '') return true;
  if (Array.isArray(value) && value.length === 0) return true;
  if (typeof value === 'object' && value !== null && Object.keys(value).length === 0) return true;
  return false;
}
function toSentenceCase(str) {
  if (typeof str !== 'string') return str; // Ensure input is a string
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function addEmployeeToRole(role_name, employeeid, rolesData) {
  for (let role of rolesData) {
    if (role.name === role_name) {
      // If no array exists yet, create one
      if (!Array.isArray(role.employees)) {
        role.employees = [employeeid];
      } else {
        // Add employee ID only if it's not already in the array
        if (!role.employees.includes(employeeid)) {
          role.employees.push(employeeid);
        }
      }
      return role; // Return the updated role
    }
  }
  // Optional: Handle case when role_name not found
  console.warn(`Role '${role_name}' not found.`);
  return null;
}

// ============================================
// Sanitization Helper for Transaction Data
// ============================================
// Converts literal "undefined" strings to null in prepared_by field
const sanitizeTransactionData = (data) => {
  if (!data) return data;

  if (Array.isArray(data)) {
    return data.map(item => {
      if (item && typeof item === 'object' && item.prepared_by) {
        return {
          ...item,
          prepared_by: (item.prepared_by === 'undefined' || item.prepared_by === null || item.prepared_by === undefined)
            ? null
            : item.prepared_by
        };
      }
      return item;
    });
  }

  if (data && typeof data === 'object' && data.prepared_by) {
    return {
      ...data,
      prepared_by: (data.prepared_by === 'undefined' || data.prepared_by === null || data.prepared_by === undefined)
        ? null
        : data.prepared_by
    };
  }

  return data;
};

const databaseUtils = {
  getDistinct: (column, table) => new Promise((resolve, reject) => {
    connection.query(`SELECT DISTINCT(${column}) FROM ${prefix}.${table}`, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    })
  }),
  cardsData: () => new Promise((resolve, reject) => {
    const query = `
      SELECT 
        '${tables.transaction}' AS table_name,
        COUNT(*) AS row_count,
        SUM(approved_budget) AS total_sum
      FROM ${prefix}.${tables.transaction}`;

    console.log({ query })
    connection.query(query, (error, results) => {
      if (error) {
        return reject(error);
      }
      resolve(results);
    });

  }),
  countPerPRClassification: async () => {
    try {
      const query = `
      WITH classificationList AS (
          SELECT DISTINCT pr_classification
          FROM ${tables.transaction}
      )
      SELECT 
          c.pr_classification,
          COUNT(t.pr_classification) AS item_count
      FROM 
          classificationList c
      JOIN 
          transid t ON c.pr_classification = t.pr_classification
      GROUP BY 
          c.pr_classification
      ORDER BY 
          c.pr_classification;`

      // Execute the query
      return new Promise((resolve, reject) => {
        connection.query(query, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (error) {
      throw error;
    }
  },
  countPerProcurementType: async () => {
    try {
      const query = `
      WITH procurementTypeList AS (
          SELECT DISTINCT procurement_type
          FROM ${tables.transaction}
      )
      SELECT 
          c.procurement_type,
          COUNT(t.procurement_type) AS item_count
      FROM 
          procurementTypeList c
      JOIN 
          transid t ON c.procurement_type = t.procurement_type
      GROUP BY 
          c.procurement_type
      ORDER BY 
          c.procurement_type;`

      // Execute the query
      return new Promise((resolve, reject) => {
        connection.query(query, (error, results) => {
          if (error) {
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (error) {
      throw error;
    }
  },
  countTotalRows: (table) => new Promise((resolve, reject) => {
    connection.query(`SELECT count(${table}) as total FROM ${prefix}.${tables.transaction}`, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  }),
  getTotalApprovedBudget: () => new Promise((resolve, reject) => {
    connection.query(`SELECT sum(approved_budget) as total FROM ${prefix}.${tables.transaction}`, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  }),
  getEmployeeSummary: async () => {
    const query = `SELECT 
        'employees' AS table_name,
        COUNT(*) AS row_count
      FROM ${prefix}.${tables.employee}`;

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  },
  getMarketScopesSummary: async () => {
    const query = `SELECT 
        'market_scoping' AS table_name,
        COUNT(*) AS row_count
      FROM ${prefix}.${tables.market_scope}`;

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  },
  getTransactionSummary: async () => {
    const query = `SELECT 
        '${tables.transaction}' AS table_name,
        COUNT(*) AS row_count,
        SUM(approved_budget) AS total_abc
      FROM ${prefix}.${tables.transaction}`;

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) {
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  },
  getEmployees: async (data) => {
    if (data) {
      data = isValidJSON(data) ? JSON.parse(data) : data;
      return await databaseUtils.retrieveData(`${tables.employee}`, '*', data)
    }
    return await databaseUtils.retrieveData(`${tables.employee}`)
  },
  getTransactions: async (data) => {
    // console.log('getTransactions - data:', data);
    let result;
    if (data) {
      data = isValidJSON(data) ? JSON.parse(data) : data;
      result = await databaseUtils.retrieveData(`${tables.transaction}`, '*', data)
    } else {
      result = await databaseUtils.retrieveData(`${tables.transaction}`)
    }
    return sanitizeTransactionData(result);
  },
  getActivities: async (data) => {
    if (data) {
      return await databaseUtils.retrieveData(`${tables.transaction_activity}`, '*', JSON.parse(data))
    }
    return await databaseUtils.retrieveData(`${tables.transaction_activity}`)
  },
  getTransactionById2: (id) => new Promise((resolve, reject) => {
    connection.query(`SELECT * FROM ${prefix}.${tables.transaction} WHERE product_id=${id}`, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  }),
  getTransactionByQRCode: async (params) => {
    if (typeof params !== 'string' || !params.includes('-')) {
      // fallback: return empty transaction
      return [];
    }

    const data = params.split('-')
    let id = Number(data[1])
    let date = moment(data[0], 'MM/DD/YYYY').format('YYYYMMDD')

    const result = await databaseUtils.retrieveData(tables.transaction, '*', { product_id: id });
    return sanitizeTransactionData(result);
  },
  getTransactionById: async (id) => {
    const result = await databaseUtils.retrieveData(tables.transaction, '*', { product_id: id });
    return sanitizeTransactionData(result);
  },
  getEmployeeById: async (id) => {
    return await databaseUtils.retrieveData(tables.employee, '*', { employeeid: id })
  },
  getEmployeeByUsername: (username) => new Promise((resolve, reject) => {
    connection.query(`SELECT * FROM ${prefix}.${tables.employee} WHERE username LIKE '${username}'`, (error, results) => {
      error ? reject(error) : resolve(results);
    })
  }),
  getEmployeesUnderSameDivision: (employeeid) => new Promise((resolve, reject) => {
    // First, get the division and section of the reference employee
    const query = `SELECT
      JSON_UNQUOTE(JSON_EXTRACT(experience, '$.lists[0].division')) AS division
    FROM transto.employees
    WHERE employeeid = ?
    LIMIT 1;
`;
    connection.query(query, [employeeid], (error, results) => {
      if (error) return reject(error);
      if (!results.length) return resolve([]);

      const { division } = results[0];

      // Now, get all employees with the same division or section
      const query2 = `
        SELECT * FROM ${prefix}.employees
        WHERE 
          JSON_UNQUOTE(JSON_EXTRACT(experience, '$.lists[0].division')) = ?
      `;

      // console.log({query, query2})
      connection.query(query2, [division], (error2, results2) => {
        if (error2) return reject(error2);
        resolve(results2);
      });
    });
  }),
  postTransactions: async (data) => {
    let { fund_source, remarks, prepared_by, ...rawData } = data;

    fund_source = JSON.stringify(fund_source)
    remarks = JSON.stringify(remarks)
    prepared_by = JSON.stringify(prepared_by)

    let enrichedData = {
      fund_source,
      remarks,
      prepared_by,
      ...rawData,
      pr_date: convertDate(new Date()) // or use Date.now() for a timestamp
    };
    enrichedData = JSON.stringify(enrichedData)
    return await databaseUtils.storeData(tables.transaction, enrichedData);
  },

  postPurchaseRequest: async (data) => {
    console.log('Posting Purchase Request with data:', data)
    // data = JSON.stringify(data)
    console.log('Posting Purchase Request with data:', data)
    return await databaseUtils.storeData(tables.transaction, data)
  },

  postRemarks: async (data) => {
    const { dueDate } = JSON.parse(data)
    console.log('data - adding remarks', data, dueDate)
    if (dueDate) {
      data = JSON.stringify({ ...JSON.parse(data), dueDate: convertDate(new Date(), dueDate) })
    }
    return await databaseUtils.storeData(tables.remark, data)
  },
  ___postRemarks: (data) => new Promise((resolve, reject) => {
    return databaseUtils.storeData('remarks', data)
    let { comment, user, refid, status, dueDate } = JSON.parse(data)
    let date = convertDate(new Date(), 0) // No additional hours
    let values = ''

    refid = JSON.parse(refid)
    dueDate = convertDate(new Date(), dueDate)

    if (Array.isArray(refid)) {
      values = refid
        .filter(id => id !== '0' && id !== 0) // Exclude both '0' (string) and 0 (number)
        .map(id =>
          `('${comment}', '${status}', ${id}, '${user}', '${date}', '${dueDate}')`
        )
        .join(', ');
    } else {
      values = `('${comment}', '${status}', ${refid}, '${user}', '${date}', '${dueDate}')`
    }

    connection.query(`INSERT INTO remarks (comment, status, refid, user, date, dueDate) VALUES ${values}`, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  putTransactions: async (data) => {
    // Trap if either is missing, not an object, or empty
    const { set, where } = JSON.parse(data);

    if (
      !set || typeof set !== 'object' || Object.keys(set).length === 0 ||
      !where || typeof where !== 'object' || Object.keys(where).length === 0
    ) {
      return false;
    }

    return await databaseUtils.amendData(tables.transaction, data)
  },
  hideToDisplay: async (component, id) => {
    try {
      // Fetch the existing list for the given component
      // let [rows] = connection.query(`SELECT * FROM ${prefix}.discarding WHERE component = ?`, [component]);

      let rows = await databaseUtils.getListOfDiscarded(component)
      if (rows.length > 0) {
        // List exists, update it
        let data = JSON.parse(rows[0].data);

        // Add new ID if it does not already exist
        if (!data.includes(id)) {
          data.push(id);
        }

        // Update the existing record with the new data
        // connection.query(`UPDATE ${prefix}.discarding SET data = ? WHERE component = ?`, [JSON.stringify(data), component]);
        new Promise((resolve, reject) => {
          connection.query(`UPDATE ${prefix}.discarding SET data = ? WHERE component = ?`, [JSON.stringify(data), component], (error, results) => {
            if (error) reject(error);
            else resolve(results);
          });
        });
      } else {
        // List does not exist, create a new one
        let newData = [id];
        // connection.query(`INSERT INTO ${prefix}.discarding (component, data) VALUES (?, ?)`, [component, JSON.stringify(newData)]);
        new Promise((resolve, reject) => {
          connection.query(`INSERT INTO ${prefix}.discarding (component, data) VALUES (?, ?)`, [component, JSON.stringify(newData)], (error, results) => {
            if (error) reject(error);
            else resolve(results);
          });
        });
      }

      console.log('Operation successful');
      return 'Operation successful'; // Return a success message or data if needed
    } catch (error) {
      console.error('Error occurred:', error);
      throw error; // Propagate the error for further handling if necessary
    }
  },
  updateTransactionCodes: async (data) => {
    try {
      const { transid, code } = JSON.parse(data)
      let rows = await databaseUtils.retrieveData(tables.transaction, 'trans_code', { 'product_id': transid })
      if (rows.length > 0) {
        let codes = rows[0].trans_code;
        if (!codes || codes.length === 0 || typeof codes === 'string') { codes = [codes] }
        if (isValidJSON(codes)) { codes = JSON.parse(codes) }
        if (!codes.includes(code)) { codes.push(code) }

        new Promise((resolve, reject) => {
          connection.query(`UPDATE ${prefix}.${tables.transaction} SET trans_code = ? WHERE product_id = ?`, [JSON.stringify(codes), transid], (error, results) => {
            if (error) reject(error);
            else resolve(results);
          });
        });
      }

      console.log('Operation successful');
      return 'Operation successful'; // Return a success message or data if needed
    } catch (error) {
      console.error('Error occurred:', error);
      throw error; // Propagate the error for further handling if necessary
    }
  },
  getListOfDiscarded: (component = NULL) => new Promise((resolve, reject) => {
    let query = `SELECT * FROM ${prefix}.discarding`
    if (component) query += ` WHERE component = '${component}'`
    connection.query(query, (error, results) => {
      if (error) reject(error);
      else resolve(results);
    });
  }),
  getRemarks: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('remarks', '*', data)
    }

    return await databaseUtils.retrieveData('remarks')
  },
  getRemarksByRefid: (id) => new Promise((resolve, reject) => {
    connection.query(`  SELECT 
                            remarks.*, employees.*
                        FROM
                            ${prefix}.remarks AS remarks
                                JOIN
                            ${prefix}.employees AS employees ON remarks.user = employees.username
                        WHERE remarks.refid = ${id}`, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  createRemarks: (message, user) => new Promise((resolve, reject) => {
    connection.query(`INSERT INTO remarks (message, user) values ('${message}', '${user}')`, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  putRemarks: (id) => new Promise((resolve, reject) => {
  }),
  retrieveEmployee: async (data, username) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('employees', '*', data)
    }

    return await databaseUtils.retrieveData('employees')
  },
  retrieveEmployeeByUsername: async (username) => {
    return await databaseUtils.retrieveData('employees', '*', { username })
  },
  retrieveEmployeeIdsWithRole: async () => {
    const query = ` SELECT emp.employeeid, rol.role_name
                        FROM ${prefix}.employees AS emp
                        INNER JOIN ${prefix}.roles AS rol
                        ON CONCAT('[', rol.employee_ids, ']') LIKE CONCAT('%', emp.employeeid, '%');`

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },
  retrieveTransactions: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData(tables.transaction, '*', data)
    }

    return await databaseUtils.retrieveData(tables.transaction)
  },
  getData: (table) => new Promise((resolve, reject) => {
    let query = `SELECT * FROM ${prefix}.${table}`;

    connection.query(query, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  getDataById: (table, data) => new Promise((resolve, reject) => {
    // console.log({ table, data })
    data = JSON.parse(data)


    let key = Object.keys(data)
    let value = Object.values(data)

    let query = `SELECT * FROM ${prefix}.${table} WHERE ${key}=${value}`
    // console.log(query)
    connection.query(query, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  ////////////////////////////////////////////////////////////////
  // CREATE DATA
  storeData: (table, data) => new Promise((resolve, reject) => {

    console.log('before', { data })
    data = JSON.parse(data)
    console.log('after', { data })

    let keys = Object.keys(data)
    let values = Object.values(data);

    const query = `INSERT INTO ${prefix}.${table} (${keys.join(',')}) VALUES (${values.map(() => '?').join(',')})`;

    // console.log({query})
    connection.query(query, values, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  // Store Multiple Data with Duplicate Restriction
  // storeMultipleData: (table, dataArray, restrictDuplicate) => new Promise((resolve, reject) => {
  //   if (!Array.isArray(dataArray) || dataArray.length === 0) {
  //     return reject(new Error('Data must be a non-empty array'));
  //   }

  //   const keys = Object.keys(dataArray[0]);
  //   const escapedKeys = keys.map(k => `\`${k}\``).join(', ');
  //   const escapedTable = `\`${table}\``;

  //   // Build SELECT blocks for each row
  //   const selectBlocks = dataArray.map(data => {
  //     const values = keys.map(k => mysql.escape(data[k])).join(', ');
  //     const whereClause = keys
  //       .filter(k => k === 'transaction_id' || k === 'supplier_id') // adjust as needed
  //       .map(k => `target.\`${k}\` = ${mysql.escape(data[k])}`)
  //       .join(' AND ');

  //     return `
  //       SELECT ${values}
  //       WHERE NOT EXISTS (
  //         SELECT 1 FROM ${escapedTable} AS target
  //         WHERE ${whereClause}
  //       )
  //     `;
  //   });

  //   const query = `
  //     INSERT INTO ${escapedTable} (${escapedKeys})
  //     ${selectBlocks.join(' UNION ALL ')}
  //   `;

  //   console.log({ query });

  //   connection.query(query, (error, results) => {
  //     if (error) {
  //       reject(error);
  //     } else {
  //       resolve(results);
  //     }
  //   });
  // }),
  storeMultipleData: (table, dataArray, restrictDuplicate) => new Promise((resolve, reject) => {
    if (!Array.isArray(dataArray) || dataArray.length === 0) {
      return reject(new Error('Data must be a non-empty array'));
    }

    const keys = Object.keys(dataArray[0]);
    const escapedKeys = keys.map(k => `\`${k}\``).join(', ');
    const escapedTable = `\`${table}\``;

    // Build SELECT blocks for each row
    const selectBlocks = dataArray.map(data => {
      const values = keys.map(k => `${mysql.escape(data[k])} AS \`${k}\``).join(', ');
      return `SELECT ${values}`;
    });

    // Wrap in a derived table with alias "new"
    let query = `
      INSERT INTO ${escapedTable} (${escapedKeys})
      SELECT * FROM (
        ${selectBlocks.join(' UNION ALL ')}
      ) AS new
    `;

    // ✅ Use alias instead of deprecated VALUES()
    if (restrictDuplicate) {
      const updateClause = keys
        .map(k => `\`${k}\` = new.\`${k}\``)
        .join(', ');

      query += `
        ON DUPLICATE KEY UPDATE ${updateClause}
      `;
    }

    console.log({ query });

    connection.query(query, (error, results) => {
      if (error) {
        reject(error);
      } else {
        resolve(results);
      }
    });
  }),
  amendData: async (table, data) => {
    try {
      let { set, where } = JSON.parse(data);

      console.log({ set, where });

      // Trap if either is missing, not an object, or empty
      if (
        !set || typeof set !== 'object' || Object.keys(set).length === 0 ||
        !where || typeof where !== 'object' || Object.keys(where).length === 0
      ) {
        throw new Error("Invalid input: 'set' or 'where' is empty or undefined");
      }

      // Trim string values in set
      set = Object.fromEntries(
        Object.entries(set).map(([key, value]) => {
          if (typeof value === 'string') {
            return [key, value.trim()];
          }
          return [key, value];
        })
      );

      const keys = Object.keys(set);
      const values = Object.values(set);

      const conditions = Object.entries(where)
        .map(([key]) => `${key} = ?`)
        .join(' AND ');

      const query = `UPDATE ${prefix}.${table} SET ${keys.map(k => `${k} = ?`).join(', ')} WHERE ${conditions}`;
      const params = [...values, ...Object.values(where)];

      // Execute the query
      return new Promise((resolve, reject) => {
        connection.query(query, params, (error, results) => {
          if (error) reject(error);
          else resolve(results);
        });
      });

    } catch (error) {
      console.log('amendData', error);
      return Promise.reject(error);
    }

  },
  // READ DATA
  // Trapping Injectors
  // { id: 1234 } or { refid: 1234 }
  // filter = column_name
  retrieveData: (table, filter, where) => new Promise((resolve, reject) => {
    if (!filter) {
      filter = '*';
    }

    let query = `SELECT ${filter} FROM ${prefix}.${table}`;

    if (where) {
      query += " WHERE";
      query += Object.entries(where)
        .map(([key, value]) => {
          if (value === '' || value === null) {
            return ` ${key} IS NULL`;
          }

          // Check if value is JSON array
          try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) {
              return ` ${key} IN (${parsed.map(v => `'${v}'`).join(', ')})`;
            }
          } catch (e) {
            // Not JSON, continue
          }

          return ` ${key}='${value}'`;
        })
        .join(' AND');
    }
    // console.log('Retrieving Data...', query)
    connection.query(query, (error, results) => {
      if (error) {
        reject(error)
      } else {
        resolve(results)
      }
    })
  }),
  retrieveDatas: (tables, filter, where) => new Promise((resolve, reject) => {

  }),
  ///////////////////////////////////////////////////////////////
  // UPDATE
  amendEmployee: async (data) => {
    data = JSON.parse(data)

    const { experience, contacts, others } = data.set
    data.set.experience = JSON.stringify(experience)
    data.set.contacts = JSON.stringify(contacts)
    data.set.others = JSON.stringify(others)

    console.log({ data })
    console.log('-------------')

    return await databaseUtils.amendData('employees', JSON.stringify(data))
  },
  // STORE
  postEmployees: async (data) => {
    try {
      const { employeeid, roles } = JSON.parse(data); // Only parse if data is a string
      console.log({ employeeid, roles });

      // let parsedData = JSON.parse(data)
      // delete parsedData.roles;
      // parsedData = JSON.encode(parsedData)

      // Optional: Store employee data if needed
      await databaseUtils.storeData('employees', data);
      console.log('Stored employee data for:', employeeid);
    } catch (error) {
      console.error('Error during employee and role storage:', error);
    }
  },
  // END OF EMPLOYEES

  // NOTIFICATIONS
  retrieveNotifications: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('notifications', '*', data)
    }

    return await databaseUtils.retrieveData('notifications')
  },
  __retrieveNotifications: async (data, locals = {}, sessionUser = {}) => {
    let results;

    if (data) {
      data = JSON.parse(data);
      results = await databaseUtils.retrieveData('notifications', '*', data);
    } else {
      results = await databaseUtils.retrieveData('notifications');
    }

    // Resolve transactions and filter per user role + stage
    const filtered = await Promise.all(
      results.map(async notif => {
        const { meta } = notif
        const parsedMeta = JSON.parse(meta)
        const { nextStep } = parsedMeta || '{"nextStep": null, "prevStep": null}'

        // console.log(nextStep.includes('check_signing'))
        return null
      })
    );

    return filtered.filter(Boolean); // remove nulls
  },

  changeNotificationStatus: async (data) => {
    return await databaseUtils.amendData('notifications', data)
  },
  postNotifications: async (data) => {
    data = JSON.parse(data)
    data = JSON.stringify({ ...data, created_at: convertDate(new Date()), updated_at: convertDate(new Date()) })
    return await databaseUtils.storeData('notifications', data)
  },
  // endof NOTIFICATIONS
  // DOCUMENTS
  getDocumentTrackerAnalysis: () => new Promise((resolve, reject) => {
    const query = `SELECT 
                        COUNT(*) AS total_rows,
                        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft_rows,
                        SUM(CASE WHEN status = 'outgoing' THEN 1 ELSE 0 END) AS outgoing_rows
                        FROM ${prefix}.${tables.document};`
    // console.log(query)
    return connection.query(query, (error, results) => {
      if (error) { reject(error) }
      else { resolve(results) }
    })
  }),
  getDocumentTrackerActivityReplies: () => new Promise((resolve, reject) => {
    const query = ` SELECT 
                            COUNT(*) AS total_rows,
                            SUM(CASE WHEN timetocomply IS NULL THEN 1 ELSE 0 END) AS replies
                        FROM ${prefix}.documents_activity`
    return connection.query(query, (error, results) => {
      if (error) { reject(error) }
      else { resolve(results) }
    })
  }),
  createDocumentTracker: async (data) => {
    const now = convertDate(new Date())
    // data = JSON.parse(data)
    data = JSON.stringify({ ...data, created_at: now, updated_at: now })
    return await databaseUtils.storeData('documents', data)
  },
  getDocumentTrackerData: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('documents', '*', data)
    }

    return await databaseUtils.retrieveData('documents')
  },
  updateDocumentTrackerStatus: async (data) => {
    return await databaseUtils.amendData('documents', data)
  },
  createDocumentTrackerActivity: async (data) => {
    return await databaseUtils.storeData('documents_activity', data)
  },
  getDocumentTrackerActivity: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('documents_activity', '*', data)
    }

    return await databaseUtils.retrieveData('documents_activity')
  },
  getDocumentTrackerID: async (params) => {
    const data = params.split('-')
    let id = Number(data[1])
    let date = moment(data[0]).format('YYYYMMDD')

    const result = await databaseUtils.retrieveData('documents', '*', { id })
    if (result.length > 0) {
      const { created_at } = JSON.parse(JSON.stringify(result[0]))
      return (date === moment(created_at).format('YYYYMMDD')) ? JSON.stringify(result[0]) : false
    }

    return false
  },
  // endof DOCUMENTS
  getDataFromLast7Days: async (table, column) => {
    const query = `SELECT * FROM ${prefix}.${table} WHERE ${column} >= CURDATE() - INTERVAL 7 DAY;`
    // const query = ` SELECT 
    //                     ${tables.remark}.*, ${tables.transaction}.*
    //                 FROM
    //                     ${prefix}.remarks AS remarks
    //                         JOIN
    //                     ${prefix}.${tables.transaction} 
    //                         AS transactions ON remarks.refid = transactions.product_id
    //                 WHERE
    //                     remarks.date >= CURDATE() - INTERVAL 7 DAY;`

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },
  getRoles: async () => {
    return await databaseUtils.retrieveData('roles')
  },
  getCurrentUserRole: async (employeeid, columnName = 'role_name') => {
    const query = `SELECT ${columnName} FROM ${prefix}.roles WHERE employee_ids LIKE '%${employeeid}%'`
    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },
  getDivisionAndPosition: async (position, division) => {
    const query = `SELECT * 
      FROM ${prefix}.employees 
      WHERE JSON_EXTRACT(experience, '$.position') = '${position}'
        AND JSON_EXTRACT(experience, '$.division') = '${division}';`

    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },
  // Transaction Activity
  postTransactionActivity: async (data) => {
    return await databaseUtils.storeData(`${tables.transaction_activity}`, data)
  },

  getTransactionActivity: async (data) => {
    return await databaseUtils.getData(`${tables.transaction_activity}`)
  },
  getTransactionActivityId: async (data) => {
    return await databaseUtils.getDataById(`${tables.transaction_activity}`, data)
  },
  updateTransactionActivity: async (data) => {
    const results = await databaseUtils.amendData(`${tables.transaction_activity}`, data)
    return results
  },
  postTransactionsStatus: async (data) => {
    const { pr_id, previous_status, new_status, changed_by } = data
    // const { ...data, changed_by } = data 
    const results = await databaseUtils.retrieveData(`${tables.transaction_status}`, '*', { pr_id, previous_status, new_status })
    // const results = await databaseUtils.storeData(`${tables.transaction_status}`, data)
    // console.log({ data, results })
    return results
  },
  updateTransactionsStatus: async (data) => {
    return await databaseUtils.amendData(`${tables.transaction_status}`, data)
  },
  // endof Transaction Activity
  retrieveDocuments: async (table, data) => {
    return await databaseUtils.getDataById(table, data)
  },

  postSettings: async (values) => {

    console.log('postSettings', values)

    const query = `
      INSERT INTO ${prefix}.${tables.settings} 
      (key_name, value, type, description, is_active) 
      VALUES ?
      ON DUPLICATE KEY UPDATE
        value = VALUES(value),
        type = VALUES(type),
        description = VALUES(description),
        is_active = VALUES(is_active),
        updated_at = CURRENT_TIMESTAMP
    `;

    return new Promise((resolve, reject) => {
      connection.query(query, [values], (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });

  },

  postSettingsByKey: async (keyName, value, type, description, isActive) => {
    const query = `
      INSERT INTO ${prefix}.${tables.settings}
      (key_name, value, type, description, is_active)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        value = VALUES(value),
        type = VALUES(type),
        description = VALUES(description),
        is_active = VALUES(is_active)
    `;

    console.log('postSettingsByKey', { keyName, value, type, description, isActive });
    return new Promise((resolve, reject) => {
      connection.query(query, [keyName, value, type, description, isActive], (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },

  getSettings: async () => {
    const query = `
      SELECT key_name, value, type, description, is_active
      FROM ${prefix}.${tables.settings}
      WHERE is_active = 1
    `;
    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },

  getSettingByKey: async (keyName) => {
    const query = `
      SELECT key_name, value, type, description, is_active
      FROM ${prefix}.${tables.settings}
      WHERE key_name = ? AND is_active = 1
    `;
    return new Promise((resolve, reject) => {
      connection.query(query, [keyName], (error, results) => {
        if (error) reject(error);
        else resolve(results[0]); // single row
      });
    });
  },

  getSuppliers: async (data) => {
    if (data) {
      data = JSON.parse(data)
      return await databaseUtils.retrieveData('suppliers', '*', data)
    }
    return await databaseUtils.retrieveData('suppliers')
  },
  getSuppliersById: async (id) => {
    if (id) {
      return await databaseUtils.retrieveData('suppliers', '*', { id })
    }
    return await databaseUtils.retrieveData('suppliers')
  },
  postTransactionSuppliers: async (data) => {
    console.log('postTransactionSuppliers', data)
    const { suppliers, refid: transactionId } = JSON.parse(data)

    const dataArray = suppliers.map(supplier => ({
      transaction_id: parseInt(transactionId, 10),
      supplier_id: parseInt(supplier.id, 10),
      quoted_price: parseFloat(supplier.quoted_price.replace(/,/g, ''))
    }));

    console.log('dataArray', dataArray)

    return await databaseUtils.storeMultipleData('suppliers_activity', dataArray, true)
  },
  postSuppliers: async (data) => {
    console.log('postSuppliers', data)

    return await databaseUtils.storeData(tables.suppliers, JSON.stringify(data))
  },
  getTransactionSuppliers: async (data) => {
    console.log('getTransactionSuppliers', data)
    return await databaseUtils.retrieveData('suppliers_activity', '*', data)
  },
  awardTransactionSupplier: async (data) => {
    const { transaction_id, supplier_id } = JSON.parse(data)
    return await databaseUtils.amendData('suppliers_activity', JSON.stringify({
      set: { is_winner: true },
      where: { transaction_id, supplier_id }
    }))
  },
  getAwardedSupplier: async (transaction_id) => {
    return await databaseUtils.retrieveData('suppliers_activity', '*', { transaction_id, is_winner: 1 })
  },
  // Sample
  divisions: (division) => {
    let lists = ["ILD", "PMED", "FOD", "ADMIN", "RESEARCH", "REGULATORY", "AMAD", "RAED", "Others"]
    let colors = ["count", "black", "primary", "secondary", "tertiary", "info", "success", "warning", "danger"]

    let color = lists.indexOf(division)

    return colors[color];
  },
  //////////////////////////////////////////////////////
  // GUEST TOKENS

  async __storeGuestToken(tokenData) {
    // tokenData: { token, created_at, expires_at, ip, device, used }
    // status: 'active' by default
    const {
      token,
      created_at,
      expires_at,
      meta,
    } = tokenData;
    const status = 'active';
    const metadata = JSON.stringify(meta);

    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO ${prefix}.guest_accounts
          (guest_token, created_at, expires_at, status, metadata)
        VALUES (?, ?, ?, ?, ?)
      `;
      connection.query(query, [token, created_at, expires_at, status, metadata], (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },

  async storeGuestToken(tokenData) {
    const {
      token,
      created_at,
      expires_at,
      meta,
    } = tokenData;

    const status = 'active';
    const metadata = JSON.stringify(meta);

    return new Promise((resolve, reject) => {
      const query = `
        INSERT INTO ${prefix}.guest_accounts
          (guest_token, created_at, expires_at, status, metadata)
        VALUES (?, ?, ?, ?, ?)
      `;

      connection.query(
        query,
        [token, created_at, expires_at, status, metadata],
        (error, results) => {

          // ✅ Trap duplicate key
          if (error) {
            if (error.code === 'ER_DUP_ENTRY') {
              return resolve({
                success: false,
                duplicate: true,
                message: 'Guest token already exists.'
              });
            }

            return reject(error);
          }

          resolve({
            success: true,
            duplicate: false,
            insertId: results.insertId
          });
        }
      );
    });
  },

  async findGuestToken(token) {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT * FROM ${prefix}.guest_accounts
        WHERE guest_token = ?
        LIMIT 1
      `;
      connection.query(query, [token], (error, results) => {
        if (error) reject(error);
        else resolve(results.length ? results[0] : null);
      });
    });
  },

  async markGuestTokenUsed(data) {
    const { token, expires_at, meta } = data
    return new Promise((resolve, reject) => {
      const query = `
        UPDATE ${prefix}.guest_accounts
        SET status = ?, metadata = JSON_SET(metadata, '$.used', true), expires_at = ?, metadata = ?
        WHERE guest_token = ?
      `;

      const values = [
        'used',
        expires_at,
        meta,
        token
      ];

      connection.query(query, values, (error, results) => {
        if (error) reject(error);
        else resolve(results);
      });
    });
  },
  // END GUEST TOKENS

  /////////////////////////////////////////////////////
  // MARKET SCOPE

  postMarketScope: async (data) => {
    const {
      projectTitle: project_title,
      refNo: reference_number,
      estimatedBudget: rawBudget,
      endUser: end_user_unit,
      periodOfMarketScoping: date_conducted,
      expectedDateOfDelivery: expected_delivery,
      // activity_consultations: consultations_with_suppliers,
      // activity_summits: participation_in_summits,
      // activity_reports: review_reports,
      // activity_brochures: review_brochures,
      // activity_price_sourcing: price_sourcing,
      // activity_philgeps: use_philgeps_data,
      // activity_other: other_activity,
      // consultations_with_suppliers,
      // participation_in_summits,
      // review_reports,
      // review_brochures,
      // price_sourcing,
      // use_philgeps_data,
      other_activity,
      other_docs: documentation,
      preparedBy,
      preparedDate: prepared_by_date,
      preparedSignature: prepared_by_signature,
      reviewedBy,
      reviewedDate: reviewed_by_date,
      reviewedSignature: reviewed_by_signature,
      _suppliers,
      supplier_amount,
    } = data;

    const estimated_budget = parseFloat(rawBudget.replace(/,/g, ""));

    const consultations_with_suppliers = JSON.stringify(data.consultations_with_suppliers);
    const participation_in_summits = JSON.stringify(data.participation_in_summits);
    const review_reports = JSON.stringify(data.review_reports);
    const review_brochures = JSON.stringify(data.review_brochures);
    const price_sourcing = JSON.stringify(data.price_sourcing);
    const use_philgeps_data = JSON.stringify(data.use_philgeps_data);

    // Safely split names and positions
    const [prepared_by_name = null, prepared_by_position = null] =
      preparedBy?.split(", ").map((s) => s.trim()) || [];

    const [reviewed_by_name = null, reviewed_by_position = null] =
      reviewedBy?.split(", ").map((s) => s.trim()) || [];

    const suppliersQoutedAmount = _suppliers ? Object.fromEntries(
      _suppliers?.map((sup, i) => [sup, supplier_amount[i]])
    ) : [];

    const parsedSuppliersQoutedAmount = JSON.stringify(suppliersQoutedAmount)

    const query = `
      INSERT INTO ${prefix}.market_scoping (
        project_title,
        reference_number,
        estimated_budget,
        end_user_unit,
        date_conducted,
        expected_delivery,
        consultations_with_suppliers,
        participation_in_summits,
        review_reports,
        review_brochures,
        price_sourcing,
        use_philgeps_data,
        other_activity,
        documentation,
        prepared_by_name,
        prepared_by_position,
        prepared_by_date,
        prepared_by_signature,
        reviewed_by_name,
        reviewed_by_position,
        reviewed_by_date,
        reviewed_by_signature, 
        meta
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      project_title || null,
      reference_number || null,
      estimated_budget || null,
      end_user_unit || null,
      date_conducted || null,
      expected_delivery || null,
      consultations_with_suppliers || null,
      participation_in_summits || null,
      review_reports || null,
      review_brochures || null,
      price_sourcing || null,
      use_philgeps_data || null,
      other_activity || null,
      documentation || null,
      prepared_by_name,
      prepared_by_position,
      prepared_by_date || null,
      prepared_by_signature || null,
      reviewed_by_name,
      reviewed_by_position,
      reviewed_by_date || null,
      reviewed_by_signature || null,
      parsedSuppliersQoutedAmount
    ];

    return new Promise((resolve, reject) => {
      connection.query(query, values, (error, results) => {
        if (error) {
          console.error("Error inserting market scope:", error.sqlMessage);
          reject(error);
        } else {
          resolve(results);
        }
      });
    });
  },

  postMarketScopeResults: async (data) => {
    const { scoping_id, results, document_reference } = data;

    try {
      const query = `
        INSERT INTO market_scoping_results 
        (scoping_id, results, document_reference) 
        VALUES (?, ?, ?)
      `;
      const values = [scoping_id, JSON.stringify(results), document_reference];

      return new Promise((resolve, reject) => {
        connection.query(query, values, (error, res) => {
          if (error) {
            console.error("Error inserting market scope:", error.sqlMessage);
            reject(error);
          } else {
            resolve({
              success: true,
              insertId: res.insertId,
              affectedRows: res.affectedRows
            });
          }
        });
      });

    } catch (err) {
      console.error("Unexpected error:", err);
      throw err; // propagate error to caller
    }
  },

  getMarketScopes: async (data) => {
    if (data) {
      return await databaseUtils.retrieveData(`${tables.market_scope}`, '*', data)
    }
    return await databaseUtils.retrieveData(`${tables.market_scope}`)
  },

  getMarketScopesResults: async (data) => {
    if (data) {
      return await databaseUtils.retrieveData(tables.market_scope_results, '*', data)
    }
    return await databaseUtils.retrieveData(tables.market_scope_results)
  },

  getMarketScopingByTransactionId: async (transactionId) => {
    try {
      const query = `SELECT *
                    FROM ${tables.market_scope}
                    WHERE JSON_CONTAINS(reference_number, ?)`;

      return new Promise((resolve, reject) => {
        connection.query(query, transactionId, (error, results) => {
          if (error) {
            console.error("Error getting market scope:", error.sqlMessage);
            reject(error);
          } else {
            resolve(results);
          }
        });
      });
    } catch (error) {
      console.error("Unexpected error: getMarketScopingByTransactionId()", error);
      throw error; // propagate error to caller
    }
  },
  getPurchaseRequests: async (data) => {
    try {
      if (data) {
        return await databaseUtils.retrieveData('transid', '*', data)
      }
      return await databaseUtils.retrieveData('transid', data)
    } catch (error) {
      console.error("Unexpected error: getPurchaseRequests()", error);
      throw error; // propagate error to caller
    }
  },
  getPurchaseOrders: async (data) => {
    try {
      if (data) {
        return await databaseUtils.retrieveData('purchase_orders', '*', data)
      }
      return await databaseUtils.retrieveData('purchase_orders', data)
    } catch (error) {
      console.error("Unexpected error: getPurchaseOrders()", error);
      throw error; // propagate error to caller
    }
  },
  postPurchaseOrders: async (data) => {
    try {

      const _keys = Object.keys(data); // column names
      const placeholders = '(' + _keys.map(() => '?').join(', ') + ')';
      const values = Object.values(data);

      const query = `
        INSERT INTO ${prefix}.purchase_orders
          (${_keys.join(', ')})
        VALUES ${placeholders}
      `;

      return new Promise((resolve, reject) => {
        connection.query(query, values, (error, results) => {
          if (error) reject(error);
          else resolve(results);
        });
      });

    } catch (error) {
      console.error("Unexpected error: postPurchaseOrders()", error);
      throw error; // propagate error to caller
    }
  },

  postPurchaseOrderProducts: async (data) => {
    try {

      const _keys = Object.keys(data[0]); // column names
      const placeholders = '(' + _keys.map(() => '?').join(', ') + ')';

      // Build VALUES for all rows
      const valuesSql = data.map(() => placeholders).join(', ');

      // Flatten values into one array
      const values = data.flatMap(obj => Object.values(obj));

      const query = `
        INSERT INTO ${prefix}.po_products
          (${_keys.join(', ')})
        VALUES ${valuesSql}
      `;

      console.log('postPurchaseOrderProducts', { query, values });

      return new Promise((resolve, reject) => {
        connection.query(query, values, (error, results) => {
          if (error) reject(error);
          else resolve(results);
        });
      });

    } catch (error) {
      console.error("Unexpected error: postPOProducts()", error);
      throw error; // propagate error to caller
    }
  },

  getPurchaseOrderProducts: async (data) => {
    try {
      if (data) {
        return await databaseUtils.retrieveData('po_products', '*', data)
      }
      return await databaseUtils.retrieveData('po_products', data)
    } catch (error) {
      console.error("Unexpected error: getPOProducts()", error);
      throw error; // propagate error to caller
    }
  },

  postDisbursementVouchers: async (data) => {
    try {
      const _keys = Object.keys(data); // column names
      const placeholders = '(' + _keys.map(() => '?').join(', ') + ')';
      const values = Object.values(data);

      const query = `
        INSERT INTO ${prefix}.disbursement_vouchers
          (${_keys.join(', ')})
        VALUES ${placeholders}
      `;

      return new Promise((resolve, reject) => {
        connection.query(query, values, (error, results) => {
          if (error) reject(error);
          else resolve(results);
        });
      });

    } catch (error) {
      console.error("Unexpected error: postDisbursementVouchers()", error);
      throw error; // propagate error to caller
    }
  },

  getDisbursementVouchers: async (data) => {
    try {
      if (data) {
        return await databaseUtils.retrieveData('disbursement_vouchers', '*', data)
      }
      return await databaseUtils.retrieveData('disbursement_vouchers', data)
    } catch (error) {
      console.error("Unexpected error: getDisbursementVouchers()", error);
      throw error; // propagate error to caller
    }
  },

  postDisbursementVouchersActivity: async (data) => {
    try {
      const _keys = Object.keys(data);
      const placeholders = '(' + _keys.map(() => '?').join(', ') + ')';
      const values = Object.values(data);

      const query = `
        INSERT INTO ${prefix}.disbursement_voucher_activities
          (${_keys.join(', ')})
        VALUES ${placeholders}
      `;

      return new Promise((resolve, reject) => {
        connection.query(query, values, (error, results) => {
          if (error) reject(error);
          else resolve(results);
        });
      });

    } catch (error) {
      console.error("Unexpected error: postDisbursementVouchersActivity()", error);
      throw error; // propagate error to caller
    }
  },

  getDisbursementVouchersActivity: async (data) => {
    try {
      if (data) {
        return await databaseUtils.retrieveData('disbursement_voucher_activities', '*', data)
      }
      return await databaseUtils.retrieveData('disbursement_voucher_activities', data)
    } catch (error) {
      console.error("Unexpected error: getDisbursementVouchersActivity()", error);
      throw error; // propagate error to caller
    }
  },

  ///////////////////////////////
  /////////// FUNDS /////////////
  ///////////////////////////////
  getFunds: async (source) => {
    const normalized = (source || '').trim().toLowerCase();

    if (normalized === 'current') {
      return await databaseUtils.getSettingByKey('fund_source_current')
    } else if (normalized === 'continuing') {
      return await databaseUtils.getSettingByKey('fund_source_continuing')
    } else {
      const [current, continuing] = await Promise.all([
        databaseUtils.getSettingByKey('fund_source_current'),
        databaseUtils.getSettingByKey('fund_source_continuing')
      ]);
      return JSON.stringify({ current, continuing });
    }
  },

  // OFFICES
  // id is 0 for divisions and 1 for executive
  getOffice: async (id, data) => {
    if (id) {
      return await databaseUtils.retrieveData(tables.executives, '*', data)
    }
    return await databaseUtils.retrieveData(tables.divisions, '*', data)
  },

  getLastId: async (table) => {
    const query = `SELECT MAX(id) AS last_id FROM ${prefix}.${table}`;
    return new Promise((resolve, reject) => {
      connection.query(query, (error, results) => {
        if (error) reject(error);
        else resolve(results[0].last_id);
      });
    });
  },

  archive: async (table, id) => {
    const query = `UPDATE ${table} SET archive = 1 WHERE id = ?`;
    return new Promise((resolve, reject) => {
      connection.query(query, [id], (error, results) => {
        if (error) reject(error);
        else resolve(results[0]);
      });
    });
  },

  archiveMarketScopes: async(id) => {
    
    const query = `UPDATE ${prefix}.market_scope
                   SET meta = JSON_SET(meta, '$.archive', 1)
                   WHERE id = ?`
    
    return new Promise((resolve, reject) => {
      connection.query(query, [id], (error, results) => {
        if (error) reject(error);
        else resolve(results[0]);
      });
    });
  
  },

  // JSON EXTRACTS TESTING
  // [{ meta: '$.nextStep.stage', as: 'next_stage', table: 'notifications' }]
  extract_json_text: (column, path) => {
    const query = `SELECT *,
      meta->>'$.nextStep.stage' AS next_stage,
    FROM notifications;`;
  },
  // endof TESTING
}

module.exports = databaseUtils
