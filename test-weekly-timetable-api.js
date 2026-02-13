// Test script to verify weekly timetable API response structure
// This would be run in a browser console or with proper authentication

async function testWeeklyTimetableAPI() {
  try {
    console.log('Testing weekly timetable API...');
    
    // Test the main list endpoint
    const listResponse = await fetch('/api/weekly-timetable');
    const listData = await listResponse.json();
    
    console.log('List API Response:', {
      success: listData.success,
      dataType: Array.isArray(listData.data) ? 'array' : typeof listData.data,
      dataLength: Array.isArray(listData.data) ? listData.data.length : 'N/A',
      sampleItem: Array.isArray(listData.data) && listData.data.length > 0 ? {
        hasId: !!listData.data[0]._id,
        hasName: !!listData.data[0].name,
        hasWorkingDays: Array.isArray(listData.data[0].workingDays),
        hasProgramCodes: Array.isArray(listData.data[0].programCodes),
        hasCourses: Array.isArray(listData.data[0].courses),
        hasFaculty: Array.isArray(listData.data[0].faculty),
        hasTimeslots: Array.isArray(listData.data[0].timeslots),
        programCodesType: typeof listData.data[0].programCodes[0],
        coursesType: typeof listData.data[0].courses[0],
        facultyType: typeof listData.data[0].faculty[0]
      } : 'No data'
    });
    
    // Test individual timetable endpoint if we have an ID
    if (Array.isArray(listData.data) && listData.data.length > 0) {
      const firstId = listData.data[0]._id;
      console.log(`Testing individual timetable API for ID: ${firstId}`);
      
      const detailResponse = await fetch(`/api/weekly-timetable/${firstId}`);
      const detailData = await detailResponse.json();
      
      console.log('Detail API Response:', {
        success: detailData.success,
        hasData: !!detailData.data,
        hasSchedule: !!detailData.data?.schedule,
        scheduleKeys: detailData.data?.schedule ? Object.keys(detailData.data.schedule) : [],
        hasTimetable: !!detailData.data?.schedule?.timetable,
        timetableKeys: detailData.data?.schedule?.timetable ? Object.keys(detailData.data.schedule.timetable) : []
      });
    }
    
  } catch (error) {
    console.error('API Test Error:', error);
  }
}

// Export for use in browser console
if (typeof window !== 'undefined') {
  window.testWeeklyTimetableAPI = testWeeklyTimetableAPI;
  console.log('Test function available: testWeeklyTimetableAPI()');
} else {
  module.exports = { testWeeklyTimetableAPI };
}
