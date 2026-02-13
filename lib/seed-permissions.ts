import dbConnect from "./db";
import { PermissionModel } from "@/models/Permissions";

const newPermissions = [
  // Dashboard Permissions
  {
    name: 'Access Dashboard',
    code: 'dashboard.access',
    description: 'Access the main dashboard',
    category: 'Dashboard',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },

  // Timetables Permissions
  {
    name: 'Read Weekly Timetables',
    code: 'weekly_timetable.read',
    description: 'View weekly timetables',
    category: 'Timetables',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Weekly Timetables',
    code: 'weekly_timetable.create',
    description: 'Create new weekly timetables',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Weekly Timetables',
    code: 'weekly_timetable.update',
    description: 'Edit weekly timetables',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Weekly Timetables',
    code: 'weekly_timetable.delete',
    description: 'Delete weekly timetables',
    category: 'Timetables',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Monthly Timetable Permissions
  {
    name: 'Read Monthly Timetables',
    code: 'monthly_calendar.read',
    description: 'View monthly timetables and calendar views',
    category: 'Timetables',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Monthly Timetables',
    code: 'monthly_calendar.create',
    description: 'Generate new monthly timetables from weekly schedules',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Monthly Timetables',
    code: 'monthly_calendar.update',
    description: 'Edit and modify monthly timetables',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Monthly Timetables',
    code: 'monthly_calendar.delete',
    description: 'Delete monthly timetables',
    category: 'Timetables',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Holiday Groups Permissions
  {
    name: 'Read Holiday Groups',
    code: 'holiday_groups.read',
    description: 'View holiday groups',
    category: 'Timetables',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Holiday Groups',
    code: 'holiday_groups.create',
    description: 'Create new holiday groups',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Holiday Groups',
    code: 'holiday_groups.update',
    description: 'Edit holiday groups',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Holiday Groups',
    code: 'holiday_groups.delete',
    description: 'Delete holiday groups',
    category: 'Timetables',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Timeslots Permissions
  {
    name: 'Read Timeslots',
    code: 'timeslots.read',
    description: 'View timeslots',
    category: 'Timetables',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Timeslots',
    code: 'timeslots.create',
    description: 'Create new timeslots',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Timeslots',
    code: 'timeslots.update',
    description: 'Edit timeslots',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Timeslots',
    code: 'timeslots.delete',
    description: 'Delete timeslots',
    category: 'Timetables',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Programs Permissions
  {
    name: 'Read Programs',
    code: 'programs.read',
    description: 'View academic programs',
    category: 'Programs',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Programs',
    code: 'programs.create',
    description: 'Create new academic programs',
    category: 'Programs',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Programs',
    code: 'programs.update',
    description: 'Edit academic programs',
    category: 'Programs',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Programs',
    code: 'programs.delete',
    description: 'Delete academic programs',
    category: 'Programs',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Courses Permissions
  {
    name: 'Read Courses',
    code: 'courses.read',
    description: 'View courses',
    category: 'Courses',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Courses',
    code: 'courses.create',
    description: 'Create new courses',
    category: 'Courses',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Courses',
    code: 'courses.update',
    description: 'Edit courses',
    category: 'Courses',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Courses',
    code: 'courses.delete',
    description: 'Delete courses',
    category: 'Courses',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Faculty Permissions
  {
    name: 'Read Faculty',
    code: 'faculty.read',
    description: 'View faculty members',
    category: 'Faculty',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Faculty',
    code: 'faculty.create',
    description: 'Add new faculty members',
    category: 'Faculty',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Faculty',
    code: 'faculty.update',
    description: 'Edit faculty information',
    category: 'Faculty',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Faculty',
    code: 'faculty.delete',
    description: 'Remove faculty members',
    category: 'Faculty',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Syllabus Permissions
  {
    name: 'Read Syllabus',
    code: 'syllabus.read',
    description: 'View syllabus documents',
    category: 'Syllabus',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Syllabus',
    code: 'syllabus.create',
    description: 'Create new syllabus documents',
    category: 'Syllabus',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Update Syllabus',
    code: 'syllabus.update',
    description: 'Edit syllabus documents',
    category: 'Syllabus',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Delete Syllabus',
    code: 'syllabus.delete',
    description: 'Delete syllabus documents',
    category: 'Syllabus',
    subscriptionPlan: ['premium', 'enterprise']
  },

  // Examination Permissions
  {
    name: 'Read Question Papers',
    code: 'examination.read_papers',
    description: 'View question papers',
    category: 'Examination',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Question Papers',
    code: 'examination.create_papers',
    description: 'Create new question papers',
    category: 'Examination',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Evaluate Answer Sheets',
    code: 'examination.evaluate',
    description: 'Evaluate answer sheets',
    category: 'Examination',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'View Results',
    code: 'examination.view_results',
    description: 'View results and marksheets',
    category: 'Examination',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Schedule Exam Timetable',
    code: 'examination.schedule',
    description: 'Create exam timetables',
    category: 'Examination',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'View Exam Timetable',
    code: 'examination.view_timetable',
    description: 'View exam timetables',
    category: 'Examination',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Seating Arrangement',
    code: 'examination.create_seating',
    description: 'Create seating arrangements',
    category: 'Examination',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'View Seating Arrangement',
    code: 'examination.view_seating',
    description: 'View seating arrangements',
    category: 'Examination',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },

  // Resources Permissions
  {
    name: 'Read Classrooms',
    code: 'resources.read_classrooms',
    description: 'View classroom information',
    category: 'Resources',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Classrooms',
    code: 'resources.create_classrooms',
    description: 'Add new classrooms',
    category: 'Resources',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Read Resources',
    code: 'resources.read',
    description: 'View general resources',
    category: 'Resources',
    subscriptionPlan: ['free', 'basic', 'premium', 'enterprise']
  },
  {
    name: 'Create Resources',
    code: 'resources.create',
    description: 'Add new resources',
    category: 'Resources',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },

  // Holidays Management Permissions
  {
    name: 'Manage Holidays',
    code: 'holidays.manage',
    description: 'Add, edit, and delete holidays and days off',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },
  {
    name: 'Import Holidays',
    code: 'holidays.import',
    description: 'Import holidays from Excel files',
    category: 'Timetables',
    subscriptionPlan: ['premium', 'enterprise']
  },
  {
    name: 'Export Holidays',
    code: 'holidays.export',
    description: 'Export holidays to Excel files',
    category: 'Timetables',
    subscriptionPlan: ['basic', 'premium', 'enterprise']
  },

  // Settings Permissions
  {
    name: 'Manage Settings',
    code: 'settings.manage',
    description: 'Access and modify system settings',
    category: 'Settings',
    subscriptionPlan: ['premium', 'enterprise']
  }
];

export async function seedPermissions() {
  try {
    await dbConnect();
    console.log('Connected to database');

    // Insert new permissions
    for (const permission of newPermissions) {
      try {
        const existingPermission = await PermissionModel.findOne({ code: permission.code });
        
        if (!existingPermission) {
          await PermissionModel.create(permission);
          console.log(`✓ Created permission: ${permission.name}`);
        } else {
          console.log(`- Permission already exists: ${permission.name}`);
        }
      } catch (error: any) {
        console.error(`✗ Error creating permission ${permission.name}:`, error.message);
      }
    }

    console.log('\nPermission seeding completed!');
    return true;
  } catch (error: any) {
    console.error('Database connection error:', error);
    throw error;
  }
}

seedPermissions()