// Test script for the ClassTimetableScheduler
import ClassTimetableScheduler from './scripts/class-timetable-schedule.js';

// Sample test data
const testCourses = [
  {
    courseCode: 'CS101',
    courseName: 'Introduction to Computer Science',
    classesPerWeek: 3,
    classesType: 'lecture',
    courseCredit: 3,
    courseFor: ['prog1', 'prog2']
  },
  {
    courseCode: 'CS102',
    courseName: 'Data Structures',
    classesPerWeek: 2,
    classesType: 'lecture',
    courseCredit: 4,
    courseFor: ['prog1']
  },
  {
    courseCode: 'CS201',
    courseName: 'Algorithms',
    classesPerWeek: 2,
    classesType: 'lecture',
    courseCredit: 4,
    courseFor: ['prog2']
  }
];

const testPrograms = [
  {
    programId: 'prog1',
    programName: 'Computer Science',
    semester: 1,
    section: 'A'
  },
  {
    programId: 'prog2',
    programName: 'Computer Science',
    semester: 2,
    section: 'B'
  }
];

const testFaculty = [
  {
    facultyCode: 'fac1',
    facultyName: 'Dr. Smith',
    courses: ['CS101', 'CS102']
  },
  {
    facultyCode: 'fac2',
    facultyName: 'Dr. Jones',
    courses: ['CS101', 'CS201']
  }
];

const testWorkingDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const testTimeslots = [
  { label: '9:00-10:00', order: 1, isFree: false },
  { label: '10:00-11:00', order: 2, isFree: false },
  { label: '11:00-12:00', order: 3, isFree: false },
  { label: '12:00-1:00', order: 4, isFree: true }, // Lunch break
  { label: '1:00-2:00', order: 5, isFree: false },
  { label: '2:00-3:00', order: 6, isFree: false }
];

// Run the test
function runTest() {
  console.log('=== Testing ClassTimetableScheduler ===');
  
  const scheduler = new ClassTimetableScheduler(
    testCourses,
    testPrograms,
    testFaculty,
    testWorkingDays,
    testTimeslots
  );

  const result = scheduler.generateSchedule();
  
  console.log('\n=== Generated Schedule ===');
  console.log(JSON.stringify(result, null, 2));
  
  // Check if courses were scheduled
  let totalScheduled = 0;
  for (const programId in result.timetable) {
    const program = result.timetable[programId];
    for (const day in program.timetable) {
      for (const slot in program.timetable[day]) {
        if (program.timetable[day][slot] !== null) {
          totalScheduled++;
        }
      }
    }
  }
  
  console.log(`\nTotal classes scheduled: ${totalScheduled}`);
  
  // Check faculty workload
  console.log('\n=== Faculty Workload ===');
  for (const facultyCode in result.facultyWorkload) {
    const faculty = result.facultyWorkload[facultyCode];
    console.log(`${faculty.name}: ${faculty.totalHours} hours`);
  }
  
  return result;
}

// Export for use
if (typeof window !== 'undefined') {
  window.runSchedulerTest = runTest;
  console.log('Test function available: runSchedulerTest()');
} else {
  module.exports = { runTest };
}
