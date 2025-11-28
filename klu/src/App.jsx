// src/App.js
import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Chip,
  Grid,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControlLabel,
  Switch,
  Tabs,
  Tab,
  Alert,
  FormControl,
  InputLabel,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Menu as MenuIcon,
  Search as SearchIcon,
  AccountCircle,
  Dashboard as DashboardIcon,
  Schedule as SessionsIcon,
  School as CoursesIcon,
  Assignment as AttendanceIcon,
  Assessment as ReportsIcon,
  People as PeopleIcon,
  Edit as EditIcon,
  Visibility as ViewIcon,
  Check as CheckIcon,
  Close as CloseIcon
} from '@mui/icons-material';

// Mock Data
const mockStudents = [
  { id: "S1001", name: "Asha Varma", roll: "21CSE1001", section: "CSE A", email: "asha@univ.edu" },
  { id: "S1002", name: "Rahul Kumar", roll: "21CSE1002", section: "CSE A", email: "rahul@univ.edu" },
  { id: "S1003", name: "Priya Singh", roll: "21CSE1003", section: "CSE B", email: "priya@univ.edu" },
  { id: "S1004", name: "Amit Patel", roll: "21CSE1004", section: "CSE B", email: "amit@univ.edu" }
];

const mockCourses = [
  { id: "CSE301", title: "Database Management Systems", faculty: "Dr. Rao", credits: 4, minAttendance: 75 },
  { id: "CSE302", title: "Operating Systems", faculty: "Dr. Sharma", credits: 3, minAttendance: 75 },
  { id: "CSE303", title: "Computer Networks", faculty: "Dr. Gupta", credits: 4, minAttendance: 75 }
];

const mockEnrollments = [
  { studentId: "S1001", courseId: "CSE301" },
  { studentId: "S1002", courseId: "CSE301" },
  { studentId: "S1003", courseId: "CSE301" },
  { studentId: "S1004", courseId: "CSE301" },
  { studentId: "S1001", courseId: "CSE302" },
  { studentId: "S1002", courseId: "CSE302" }
];

const mockSessions = [
  { id: "SESS-001", courseId: "CSE301", date: "2025-10-01", slot: "9:00-10:00", type: "Lecture", submitted: true },
  { id: "SESS-002", courseId: "CSE301", date: "2025-10-03", slot: "9:00-10:00", type: "Lecture", submitted: true },
  { id: "SESS-003", courseId: "CSE301", date: "2025-10-08", slot: "9:00-10:00", type: "Lecture", submitted: true },
  { id: "SESS-004", courseId: "CSE301", date: "2025-10-10", slot: "9:00-10:00", type: "Lecture", submitted: false },
  { id: "SESS-005", courseId: "CSE302", date: "2025-10-02", slot: "11:00-12:00", type: "Lecture", submitted: true }
];

const mockAttendance = [
  { sessionId: "SESS-001", studentId: "S1001", status: "Present" },
  { sessionId: "SESS-001", studentId: "S1002", status: "Present" },
  { sessionId: "SESS-001", studentId: "S1003", status: "Absent" },
  { sessionId: "SESS-001", studentId: "S1004", status: "Late" },
  { sessionId: "SESS-002", studentId: "S1001", status: "Present" },
  { sessionId: "SESS-002", studentId: "S1002", status: "Excused" },
  { sessionId: "SESS-002", studentId: "S1003", status: "Present" },
  { sessionId: "SESS-002", studentId: "S1004", status: "Present" },
  { sessionId: "SESS-003", studentId: "S1001", status: "Present" },
  { sessionId: "SESS-003", studentId: "S1002", status: "Absent" },
  { sessionId: "SESS-003", studentId: "S1003", status: "Late" },
  { sessionId: "SESS-003", studentId: "S1004", status: "Present" }
];

// Contexts
const AuthContext = createContext();
const AttendanceContext = createContext();

// Custom Hooks
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within AttendanceProvider');
  }
  return context;
};

// Providers
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('attendance_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // Default demo user - Student
      setUser({ 
        id: "S1001", 
        name: "Asha Varma", 
        role: "Student", 
        email: "asha@univ.edu",
        faculty: null 
      });
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('attendance_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('attendance_user');
  };

  const value = {
    user,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

const AttendanceProvider = ({ children }) => {
  const [students] = useState(mockStudents);
  const [courses] = useState(mockCourses);
  const [enrollments] = useState(mockEnrollments);
  const [sessions, setSessions] = useState(mockSessions);
  const [attendance, setAttendance] = useState(mockAttendance);

  const updateAttendance = (sessionId, studentId, status) => {
    const existingIndex = attendance.findIndex(
      a => a.sessionId === sessionId && a.studentId === studentId
    );

    if (existingIndex >= 0) {
      const updated = [...attendance];
      updated[existingIndex] = { ...updated[existingIndex], status };
      setAttendance(updated);
    } else {
      setAttendance(prev => [...prev, { sessionId, studentId, status }]);
    }
  };

  const calculateAttendance = (studentId, courseId) => {
    const courseSessions = sessions.filter(s => s.courseId === courseId && s.submitted);
    const T = courseSessions.length;
    
    if (T === 0) {
      return { 
        percentage: 0, 
        counted: 0, 
        present: 0, 
        absent: 0, 
        late: 0, 
        excused: 0, 
        total: 0,
        effectivePresents: 0
      };
    }

    let P = 0, A = 0, L = 0, E = 0;

    courseSessions.forEach(session => {
      const record = attendance.find(a => 
        a.sessionId === session.id && a.studentId === studentId
      );
      
      if (record) {
        switch (record.status) {
          case 'Present': P++; break;
          case 'Absent': A++; break;
          case 'Late': L++; break;
          case 'Excused': E++; break;
          default: A++; break;
        }
      } else {
        A++;
      }
    });

    const countedSessions = T - E;
    const effectivePresents = P + 0.5 * L;
    const percentage = countedSessions > 0 ? (effectivePresents / countedSessions) * 100 : 0;

    return {
      percentage: Math.round(percentage * 100) / 100,
      counted: countedSessions,
      present: P,
      absent: A,
      late: L,
      excused: E,
      total: T,
      effectivePresents
    };
  };

  const value = {
    students,
    courses,
    enrollments,
    sessions,
    attendance,
    updateAttendance,
    calculateAttendance
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
};

// Navigation Drawer Component
const NavigationDrawer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
    { text: 'Sessions', icon: <SessionsIcon />, path: '/sessions' },
    { text: 'Courses', icon: <CoursesIcon />, path: '/courses' },
    { text: 'My Attendance', icon: <AttendanceIcon />, path: '/my-attendance' },
    { text: 'Reports', icon: <ReportsIcon />, path: '/reports' },
  ];

  return (
    <div>
      <Typography variant="h6" sx={{ p: 2, textAlign: 'center' }}>
        Portal Menu
      </Typography>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Chip 
          label={user?.role || 'Unknown'} 
          color="primary" 
          variant="outlined"
          sx={{ width: '100%' }}
        />
      </Box>
    </div>
  );
};

// App Layout Component
const AppLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { user, logout } = useAuth();
  const drawerWidth = 240;

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
  };

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            Academic Attendance Portal
          </Typography>

          <TextField
            size="small"
            placeholder="Search..."
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ 
              mr: 2,
              backgroundColor: 'white',
              borderRadius: 1,
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  border: 'none',
                },
              },
            }}
          />

          <IconButton
            size="large"
            aria-label="account of current user"
            aria-controls="menu-appbar"
            aria-haspopup="true"
            onClick={handleMenu}
            color="inherit"
          >
            <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
              {user?.name?.charAt(0) || 'U'}
            </Avatar>
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={anchorEl}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            keepMounted
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            open={Boolean(anchorEl)}
            onClose={handleClose}
          >
            <MenuItem onClick={handleClose}>Profile</MenuItem>
            <MenuItem onClick={handleLogout}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', sm: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          <NavigationDrawer />
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', sm: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
          open
        >
          <NavigationDrawer />
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8
        }}
      >
        {children}
      </Box>
    </Box>
  );
};

// Attendance Dialog Component
const AttendanceDialog = ({ open, session, onClose, mode }) => {
  const { students, enrollments, attendance, updateAttendance, courses } = useAttendance();
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectAll, setSelectAll] = useState(true);

  useEffect(() => {
    if (session && open) {
      const courseStudents = enrollments
        .filter(e => e.courseId === session.courseId)
        .map(e => students.find(s => s.id === e.studentId))
        .filter(Boolean);

      const records = courseStudents.map(student => {
        const existing = attendance.find(a => 
          a.sessionId === session.id && a.studentId === student.id
        );
        return {
          id: student.id,
          studentId: student.id,
          name: student.name,
          roll: student.roll,
          section: student.section,
          status: existing?.status || (selectAll ? 'Present' : 'Absent')
        };
      });

      setAttendanceRecords(records);
    }
  }, [session, students, enrollments, attendance, selectAll, open]);

  const handleStatusChange = (studentId, newStatus) => {
    setAttendanceRecords(prev =>
      prev.map(record =>
        record.studentId === studentId ? { ...record, status: newStatus } : record
      )
    );
  };

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setAttendanceRecords(prev =>
      prev.map(record => ({
        ...record,
        status: newSelectAll ? 'Present' : 'Absent'
      }))
    );
  };

  const handleSubmit = () => {
    if (session) {
      attendanceRecords.forEach(record => {
        updateAttendance(session.id, record.studentId, record.status);
      });
    }
    onClose();
  };

  const columns = [
    { field: 'roll', headerName: 'Roll No', width: 120 },
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'section', headerName: 'Section', width: 100 },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === 'Present' ? 'success' :
            params.value === 'Absent' ? 'error' :
            params.value === 'Late' ? 'warning' : 'default'
          }
          size="small"
        />
      )
    },
    ...(mode === 'edit' ? [{
      field: 'actions',
      headerName: 'Actions',
      width: 200,
      renderCell: (params) => (
        <Box>
          <Button
            size="small"
            color="success"
            onClick={() => handleStatusChange(params.row.studentId, 'Present')}
            startIcon={<CheckIcon />}
          >
            Present
          </Button>
          <Button
            size="small"
            color="error"
            onClick={() => handleStatusChange(params.row.studentId, 'Absent')}
            startIcon={<CloseIcon />}
          >
            Absent
          </Button>
        </Box>
      )
    }] : [])
  ];

  const course = courses.find(c => c.id === session?.courseId);
  const presentCount = attendanceRecords.filter(r => r.status === 'Present').length;
  const absentCount = attendanceRecords.filter(r => r.status === 'Absent').length;
  const lateCount = attendanceRecords.filter(r => r.status === 'Late').length;
  const excusedCount = attendanceRecords.filter(r => r.status === 'Excused').length;

  if (!session) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        {mode === 'edit' ? 'Take Attendance' : 'View Attendance'} - {course?.title || 'Unknown Course'}
        <Typography variant="subtitle2" color="text.secondary">
          {session?.date} • {session?.slot} • {session?.type}
        </Typography>
      </DialogTitle>
      
      <DialogContent>
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="success.main" variant="h6">
                  {presentCount} Present
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="error.main" variant="h6">
                  {absentCount} Absent
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="warning.main" variant="h6">
                  {lateCount} Late
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" variant="h6">
                  {excusedCount} Excused
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {mode === 'edit' && (
          <FormControlLabel
            control={
              <Switch
                checked={selectAll}
                onChange={handleSelectAll}
                color="primary"
              />
            }
            label="Mark All Present"
            sx={{ mb: 2 }}
          />
        )}

        <Box sx={{ height: 400, width: '100%' }}>
          <DataGrid
            rows={attendanceRecords}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[10]}
            disableSelectionOnClick
          />
        </Box>
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        {mode === 'edit' && (
          <Button onClick={handleSubmit} variant="contained" color="primary">
            Submit Attendance
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

// Dashboard Component
const Dashboard = () => {
  const { user } = useAuth();
  const { students, courses, sessions, attendance } = useAttendance();

  const stats = [
    {
      title: 'Total Students',
      value: students.length,
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2'
    },
    {
      title: 'Total Courses',
      value: courses.length,
      // changed SchoolIcon -> CoursesIcon
      icon: <CoursesIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32'
    },
    {
      title: 'Sessions Conducted',
      value: sessions.filter(s => s.submitted).length,
      // changed ScheduleIcon -> SessionsIcon
      icon: <SessionsIcon sx={{ fontSize: 40 }} />,
      color: '#ed6c02'
    },
    {
      title: 'Attendance Records',
      value: attendance.length,
      // changed AssignmentIcon -> AttendanceIcon
      icon: <AttendanceIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0'
    }
  ];


  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.name}!
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        {user?.role} Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                  </Box>
                  <Box sx={{ color: stat.color }}>
                    {stat.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

// Faculty Sessions Component
const FacultySessions = () => {
  const { user } = useAuth();
  const { sessions, courses } = useAttendance();
  const [selectedSession, setSelectedSession] = useState(null);
  const [attendanceDialogOpen, setAttendanceDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  // For demo purposes, show all sessions
  const facultySessions = sessions;

  const columns = [
    { 
      field: 'date', 
      headerName: 'Date', 
      width: 120,
      valueGetter: (params) => new Date(params.row.date).toLocaleDateString()
    },
    { field: 'slot', headerName: 'Time Slot', width: 130 },
    { 
      field: 'course', 
      headerName: 'Course', 
      width: 150,
      valueGetter: (params) => {
        const course = courses.find(c => c.id === params.row.courseId);
        return course?.title || 'Unknown';
      }
    },
    { field: 'type', headerName: 'Type', width: 120 },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <Chip 
          label={params.row.submitted ? 'Submitted' : 'Draft'} 
          color={params.row.submitted ? 'success' : 'default'}
          size="small"
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Button
            startIcon={params.row.submitted ? <ViewIcon /> : <EditIcon />}
            onClick={() => handleTakeAttendance(params.row)}
            size="small"
          >
            {params.row.submitted ? 'View' : 'Take'}
          </Button>
        </Box>
      )
    }
  ];

  const handleTakeAttendance = (session) => {
    setSelectedSession(session);
    if (session.submitted) {
      setViewDialogOpen(true);
    } else {
      setAttendanceDialogOpen(true);
    }
  };

  const handleCloseDialogs = () => {
    setAttendanceDialogOpen(false);
    setViewDialogOpen(false);
    setSelectedSession(null);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Session Management
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Manage attendance for your teaching sessions
      </Typography>

      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <DataGrid
          rows={facultySessions}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          disableSelectionOnClick
        />
      </Box>

      <AttendanceDialog
        open={attendanceDialogOpen}
        session={selectedSession}
        onClose={handleCloseDialogs}
        mode="edit"
      />

      <AttendanceDialog
        open={viewDialogOpen}
        session={selectedSession}
        onClose={handleCloseDialogs}
        mode="view"
      />
    </Box>
  );
};

// Coordinator Courses Component
const CoordinatorCourses = () => {
  const { courses, students, enrollments, sessions, calculateAttendance } = useAttendance();
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const calculateCourseStats = (courseId) => {
    const courseSessions = sessions.filter(s => s.courseId === courseId && s.submitted);
    const courseEnrollments = enrollments.filter(e => e.courseId === courseId);
    
    let totalAttendance = 0;
    let belowThresholdCount = 0;

    courseEnrollments.forEach(enrollment => {
      const studentAttendance = calculateAttendance(enrollment.studentId, courseId);
      totalAttendance += studentAttendance.percentage;
      if (studentAttendance.percentage < 75) belowThresholdCount++;
    });

    const avgAttendance = courseEnrollments.length > 0 ? 
      totalAttendance / courseEnrollments.length : 0;

    return {
      totalSessions: courseSessions.length,
      avgAttendance: Math.round(avgAttendance * 100) / 100,
      belowThresholdCount
    };
  };

  const CourseOverviewTab = ({ course }) => {
    const stats = calculateCourseStats(course.id);
    return (
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Total Sessions</Typography>
              <Typography variant="h4">{stats.totalSessions}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Average Attendance</Typography>
              <Typography variant="h4">{stats.avgAttendance}%</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Enrolled Students</Typography>
              <Typography variant="h4">
                {enrollments.filter(e => e.courseId === course.id).length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Students Below 75%</Typography>
              <Typography variant="h4" color="error">
                {stats.belowThresholdCount}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  const StudentsTab = ({ course }) => {
    const courseStudents = enrollments
      .filter(e => e.courseId === course.id)
      .map(e => ({
        student: students.find(s => s.id === e.studentId),
        attendance: calculateAttendance(e.studentId, course.id)
      }))
      .filter(item => item.student);

    return (
      <Box>
        {courseStudents.map(({ student, attendance }) => (
          <Card key={student.id} sx={{ mb: 1 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="h6">{student.name}</Typography>
                  <Typography color="text.secondary">
                    {student.roll} • {student.section}
                  </Typography>
                </Box>
                <Chip
                  label={`${attendance.percentage}%`}
                  color={attendance.percentage >= 75 ? 'success' : 'error'}
                />
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  };

  const SessionsTab = ({ course }) => {
    const courseSessions = sessions.filter(s => s.courseId === course.id);
    return (
      <Box>
        {courseSessions.map(session => (
          <Card key={session.id} sx={{ mb: 1 }}>
            <CardContent>
              <Typography variant="h6">{session.date}</Typography>
              <Typography color="text.secondary">
                {session.slot} • {session.type} • {session.submitted ? 'Submitted' : 'Draft'}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  };

  const columns = [
    { field: 'id', headerName: 'Code', width: 120 },
    { field: 'title', headerName: 'Title', width: 200 },
    { field: 'faculty', headerName: 'Faculty', width: 150 },
    { field: 'credits', headerName: 'Credits', width: 100 },
    {
      field: 'sessions',
      headerName: 'Sessions',
      width: 100,
      valueGetter: (params) => calculateCourseStats(params.row.id).totalSessions
    },
    {
      field: 'avgAttendance',
      headerName: 'Avg %',
      width: 120,
      valueGetter: (params) => calculateCourseStats(params.row.id).avgAttendance,
      renderCell: (params) => `${params.value}%`
    },
    {
      field: 'belowThreshold',
      headerName: '<75% Count',
      width: 120,
      valueGetter: (params) => calculateCourseStats(params.row.id).belowThresholdCount,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          color={params.value > 0 ? 'error' : 'success'}
          size="small"
        />
      )
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      renderCell: (params) => (
        <Button
          startIcon={<ViewIcon />}
          onClick={() => handleViewCourse(params.row)}
          size="small"
        >
          View
        </Button>
      )
    }
  ];

  const handleViewCourse = (course) => {
    setSelectedCourse(course);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedCourse(null);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Course Overview
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Monitor attendance across all courses
      </Typography>

      <Box sx={{ height: 600, width: '100%', mt: 3 }}>
        <DataGrid
          rows={courses}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          disableSelectionOnClick
        />
      </Box>

      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={handleCloseDrawer}
        sx={{ '& .MuiDrawer-paper': { width: 600 } }}
      >
        {selectedCourse && (
          <Box sx={{ p: 3 }}>
            <Typography variant="h5" gutterBottom>
              {selectedCourse.title}
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" gutterBottom>
              {selectedCourse.id} • {selectedCourse.faculty}
            </Typography>

            <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 2 }}>
              <Tab label="Overview" />
              <Tab label="Students" />
              <Tab label="Sessions" />
            </Tabs>

            {tabValue === 0 && <CourseOverviewTab course={selectedCourse} />}
            {tabValue === 1 && <StudentsTab course={selectedCourse} />}
            {tabValue === 2 && <SessionsTab course={selectedCourse} />}
          </Box>
        )}
      </Drawer>
    </Box>
  );
};

// Student Attendance Component
const StudentAttendance = () => {
  const { user } = useAuth();
  const { courses, enrollments, calculateAttendance, sessions, attendance } = useAttendance();
  const [selectedCourse, setSelectedCourse] = useState('');

  const studentCourses = enrollments
    .filter(e => e.studentId === user?.id)
    .map(e => courses.find(c => c.id === e.courseId))
    .filter(Boolean);

  const attendanceData = selectedCourse ? calculateAttendance(user?.id, selectedCourse) : null;

  const sessionHistory = sessions
    .filter(s => s.courseId === selectedCourse && s.submitted)
    .map(session => {
      const record = attendance.find(a => a.sessionId === session.id && a.studentId === user?.id);
      return { ...session, status: record?.status || 'Absent' };
    });

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        My Attendance
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Track your attendance performance
      </Typography>

      <FormControl fullWidth sx={{ mb: 3, maxWidth: 300 }}>
        <InputLabel>Select Course</InputLabel>
        <Select 
          value={selectedCourse} 
          onChange={(e) => setSelectedCourse(e.target.value)} 
          label="Select Course"
        >
          {studentCourses.map(course => (
            <MenuItem key={course.id} value={course.id}>
              {course.title}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {attendanceData && selectedCourse && (
        <>
          {attendanceData.percentage < 75 && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              Your attendance is {attendanceData.percentage}%, which is below the required 75%. 
              You need to improve your attendance.
            </Alert>
          )}

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Overall Attendance
                  </Typography>
                  <Typography 
                    variant="h2" 
                    color={attendanceData.percentage >= 75 ? 'success.main' : 'error.main'}
                    sx={{ textAlign: 'center', my: 3 }}
                  >
                    {attendanceData.percentage}%
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                    Based on {attendanceData.counted} counted sessions out of {attendanceData.total} total
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Attendance Breakdown
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography color="text.secondary">Total Sessions</Typography>
                      <Typography variant="h6">{attendanceData.total}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography color="text.secondary">Counted</Typography>
                      <Typography variant="h6">{attendanceData.counted}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography color="success.main">Present</Typography>
                      <Typography variant="h6">{attendanceData.present}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography color="error.main">Absent</Typography>
                      <Typography variant="h6">{attendanceData.absent}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography color="warning.main">Late</Typography>
                      <Typography variant="h6">{attendanceData.late}</Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography color="text.secondary">Excused</Typography>
                      <Typography variant="h6">{attendanceData.excused}</Typography>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography color="text.secondary">Effective Presents</Typography>
                      <Typography variant="h6">{attendanceData.effectivePresents}</Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Worked Example */}
          {selectedCourse === 'CSE301' && (
            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Worked Example (CSE301)
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  T = 12; P = 8; A = 2; L = 2; E = 1<br/>
                  Counted Sessions = 12 - 1 = 11<br/>
                  Effective Presents = 8 + 0.5*2 = 9<br/>
                  Attendance % = 9 / 11 * 100 = 81.82%
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Session History */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Session History
              </Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Time Slot</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {sessionHistory.map(session => (
                      <TableRow key={session.id}>
                        <TableCell>{new Date(session.date).toLocaleDateString()}</TableCell>
                        <TableCell>{session.slot}</TableCell>
                        <TableCell>{session.type}</TableCell>
                        <TableCell>
                          <Chip 
                            label={session.status} 
                            color={
                              session.status === 'Present' ? 'success' :
                              session.status === 'Absent' ? 'error' :
                              session.status === 'Late' ? 'warning' : 'default'
                            } 
                            size="small" 
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

// Reports Component
const Reports = () => {
  const { courses, students, enrollments, calculateAttendance } = useAttendance();
  const [selectedCourse, setSelectedCourse] = useState('');

  const shortageList = selectedCourse ? enrollments
    .filter(e => e.courseId === selectedCourse)
    .map(e => ({ 
      student: students.find(s => s.id === e.studentId), 
      attendance: calculateAttendance(e.studentId, selectedCourse) 
    }))
    .filter(({ attendance }) => attendance.percentage < 75)
    .sort((a, b) => a.attendance.percentage - b.attendance.percentage) : [];

  const handleDownloadCSV = () => {
    if (!shortageList.length) return;
    
    const headers = ['Roll No', 'Name', 'Section', 'Attendance %', 'Deficit %'];
    const csvContent = [
      headers.join(','),
      ...shortageList.map(({ student, attendance }) => [
        student.roll,
        student.name,
        student.section,
        attendance.percentage.toFixed(2),
        (75 - attendance.percentage).toFixed(2)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_shortage_${selectedCourse}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Reports & Analytics
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Generate attendance reports and exports
      </Typography>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Course Shortage List
          </Typography>
          <FormControl fullWidth sx={{ mb: 2, maxWidth: 300 }}>
            <InputLabel>Select Course</InputLabel>
            <Select 
              value={selectedCourse} 
              onChange={(e) => setSelectedCourse(e.target.value)} 
              label="Select Course"
            >
              {courses.map(course => (
                <MenuItem key={course.id} value={course.id}>
                  {course.title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {selectedCourse && (
            <>
              <Button 
                variant="contained" 
                onClick={handleDownloadCSV} 
                disabled={!shortageList.length}
                sx={{ mb: 2 }}
              >
                Download CSV ({shortageList.length} students below 75%)
              </Button>
              
              {shortageList.length > 0 ? (
                <TableContainer component={Paper}>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Roll No</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Section</TableCell>
                        <TableCell>Attendance %</TableCell>
                        <TableCell>Deficit %</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {shortageList.map(({ student, attendance }) => (
                        <TableRow key={student.id}>
                          <TableCell>{student.roll}</TableCell>
                          <TableCell>{student.name}</TableCell>
                          <TableCell>{student.section}</TableCell>
                          <TableCell>
                            <Chip 
                              label={`${attendance.percentage}%`} 
                              color="error" 
                              size="small" 
                            />
                          </TableCell>
                          <TableCell>{(75 - attendance.percentage).toFixed(2)}%</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              ) : (
                <Typography color="text.secondary">
                  No students below 75% attendance threshold
                </Typography>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="h5" color="error" gutterBottom>
            Something went wrong
          </Typography>
          <Typography variant="body1">
            Please refresh the page or try again later.
          </Typography>
          <Button 
            variant="contained" 
            onClick={() => window.location.reload()}
            sx={{ mt: 2 }}
          >
            Refresh Page
          </Button>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Main App Component
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <AttendanceProvider>
            <Router>
              <AppLayout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/sessions" element={<FacultySessions />} />
                  <Route path="/courses" element={<CoordinatorCourses />} />
                  <Route path="/my-attendance" element={<StudentAttendance />} />
                  <Route path="/reports" element={<Reports />} />
                </Routes>
              </AppLayout>
            </Router>
          </AttendanceProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;