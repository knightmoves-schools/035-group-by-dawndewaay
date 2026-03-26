const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

function runScript(db, script) {
  const sql = fs.readFileSync(script, 'utf8');
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

const getAllFromEmployee = (db) => {
  const sql = `SELECT * FROM EMPLOYEE`;
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

const buildCounts = (employees) => {
  let bachelors = 0;
  let phd = 0;
  let masters = 0;
  employees.forEach((employee) => {

    if(employee.EDUCATION == "Bachelors")
      bachelors++
    if(employee.EDUCATION == "PhD")
      phd++
    if(employee.EDUCATION == "Masters")
      masters++
  });
  
  return [
    {
      Count: bachelors,
      EDUCATION: "Bachelors"
    },
    {
      Count: phd,
      EDUCATION: "PhD"
    },
    {
      Count: masters,
      EDUCATION: "Masters"
    }
  ]
}

const orderByCount = (a, b) => {
  if (a.Count > b.Count)
    return 1;
  else if (b.Count > a.Count)
    return -1;
  else
    return 0;
}

describe('the SQL in the `exercise.sql` file', () => {
  let db;
  let scriptPath;

  beforeAll(() => {
    const dbPath = path.resolve(__dirname, '..', 'lesson35.db');
    db = new sqlite3.Database(dbPath);

    scriptPath = path.resolve(__dirname, '..', 'exercise.sql');
  });

  afterAll(() => {
    db.close();
  });

  it('should count the number of each education value in the EDUCATION column in Employees table', async () => {
      const results = await runScript(db, scriptPath);
      const employees = await getAllFromEmployee(db);
      const expected = buildCounts(employees);

      expect(results.sort(orderByCount)).toEqual(expected.sort(orderByCount));
  });
});
