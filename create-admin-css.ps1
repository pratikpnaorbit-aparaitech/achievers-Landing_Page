$css = @"
* {
  box-sizing: border-box;
}

body {
  margin: 0;
}

button,
input,
select,
textarea {
  font: inherit;
}

.admin-dashboard {
  min-height: 100vh;
  background: #f4f7fb;
  color: #1f2937;
  font-family: Arial, Helvetica, sans-serif;
}

.admin-sidebar {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1000;
  display: flex;
  width: 270px;
  flex-direction: column;
  overflow-y: auto;
  background: linear-gradient(180deg, #17233d 0%, #243b61 100%);
  box-shadow: 8px 0 28px rgba(17, 31, 55, 0.14);
  transition: transform 0.28s ease;
}

.admin-brand {
  display: flex;
  min-height: 92px;
  align-items: center;
  gap: 12px;
  padding: 20px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.admin-logo {
  display: flex;
  width: 46px;
  height: 46px;
  min-width: 46px;
  align-items: center;
  justify-content: center;
  border-radius: 13px;
  background: linear-gradient(135deg, #ff9f43, #ff7b3f);
  color: #ffffff;
  font-size: 22px;
  font-weight: 700;
}

.admin-brand h2 {
  margin: 0;
  color: #ffffff;
  font-size: 23px;
}

.admin-brand p {
  margin: 3px 0 0;
  color: #aebed7;
  font-size: 12px;
}

.sidebar-close-button {
  display: none;
  margin-left: auto;
  border: 0;
  background: transparent;
  color: #ffffff;
  font-size: 28px;
  cursor: pointer;
}

.admin-navigation {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  padding: 20px 14px;
}

.admin-navigation button {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 14px;
  padding: 13px 15px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: #c5d1e4;
  text-align: left;
  cursor: pointer;
  transition: 0.2s ease;
}

.admin-navigation button:hover,
.admin-navigation button.active-menu {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  transform: translateX(3px);
}

.admin-navigation button.active-menu {
  box-shadow: inset 4px 0 0 #ff9f43;
}

.menu-icon {
  display: inline-flex;
  width: 24px;
  justify-content: center;
  font-size: 17px;
}

.admin-logout-button {
  display: flex;
  width: calc(100% - 28px);
  align-items: center;
  gap: 12px;
  margin: 10px 14px 20px;
  padding: 13px 15px;
  border: 0;
  border-radius: 11px;
  background: rgba(239, 68, 68, 0.12);
  color: #ffb7b7;
  cursor: pointer;
}

.admin-logout-button:hover {
  background: rgba(239, 68, 68, 0.22);
  color: #ffffff;
}

.admin-main {
  min-height: 100vh;
  margin-left: 270px;
  padding: 28px;
}

.admin-header {
  display: flex;
  min-height: 76px;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 24px;
  padding: 15px 20px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 8px 24px rgba(35, 54, 88, 0.06);
}

.admin-header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.admin-header-left p {
  margin: 0 0 4px;
  color: #7b8799;
  font-size: 13px;
}

.admin-header-left h1 {
  margin: 0;
  color: #1f2937;
  font-size: 25px;
}

.mobile-menu-button {
  display: none;
  width: 42px;
  height: 42px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 10px;
  background: #eef3f8;
  color: #23395d;
  font-size: 20px;
  cursor: pointer;
}

.admin-header-right {
  display: flex;
  align-items: center;
  gap: 18px;
}

.notification-button {
  position: relative;
  display: flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 50%;
  background: #f3f6fa;
  cursor: pointer;
}

.notification-button span {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 8px;
  height: 8px;
  border: 2px solid #ffffff;
  border-radius: 50%;
  background: #ef4444;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-avatar {
  display: flex;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #23395d, #ff9f43);
  color: #ffffff;
  font-weight: 700;
}

.admin-profile-text strong,
.admin-profile-text small {
  display: block;
}

.admin-profile-text strong {
  color: #2a3548;
  font-size: 14px;
}

.admin-profile-text small {
  margin-top: 3px;
  color: #8a94a4;
  font-size: 11px;
}

.admin-welcome-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
  padding: 30px;
  border-radius: 20px;
  background: linear-gradient(135deg, #23395d 0%, #365a8c 75%, #466d9f 100%);
  box-shadow: 0 14px 30px rgba(35, 57, 93, 0.2);
  color: #ffffff;
}

.admin-welcome-card p {
  margin: 0 0 8px;
  color: #c5d3e7;
  font-size: 13px;
}

.admin-welcome-card h2 {
  margin: 0 0 10px;
  font-size: 28px;
}

.admin-welcome-card span {
  display: block;
  max-width: 700px;
  color: #dbe5f3;
  font-size: 14px;
  line-height: 1.6;
}

.add-student-button {
  min-width: 175px;
  padding: 13px 18px;
  border: 0;
  border-radius: 11px;
  background: #ff9f43;
  color: #ffffff;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.add-student-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(255, 159, 67, 0.32);
}

.admin-stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.admin-stat-card {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 16px;
  padding: 22px;
  border: 1px solid #edf0f5;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 8px 22px rgba(30, 55, 90, 0.05);
  transition: 0.22s ease;
}

.admin-stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 25px rgba(30, 55, 90, 0.1);
}

.stat-icon {
  display: flex;
  width: 56px;
  height: 56px;
  min-width: 56px;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  font-size: 23px;
}

.students-stat {
  background: #e9f2ff;
}

.faculty-stat {
  background: #eaf9ef;
}

.courses-stat {
  background: #fff3e8;
}

.fees-stat {
  background: #fcecee;
  color: #dc2626;
  font-weight: 700;
}

.admin-stat-card p {
  margin: 0;
  color: #7d8999;
  font-size: 13px;
}

.admin-stat-card h3 {
  margin: 7px 0;
  color: #202b3c;
  font-size: 25px;
}

.admin-stat-card span {
  font-size: 11px;
}

.stat-positive {
  color: #219653;
}

.stat-negative {
  color: #eb5757;
}

.stat-neutral {
  color: #66758a;
}

.admin-overview-grid,
.admin-middle-grid,
.admin-bottom-grid {
  display: grid;
  gap: 22px;
  margin-bottom: 24px;
}

.admin-overview-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-middle-grid {
  grid-template-columns: minmax(0, 1.8fr) minmax(300px, 0.8fr);
}

.admin-bottom-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.admin-card {
  min-width: 0;
  padding: 24px;
  border: 1px solid #edf0f5;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 8px 22px rgba(30, 55, 90, 0.05);
}

.admin-card-heading,
.admin-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 22px;
}

.admin-card-heading p,
.admin-section-title p {
  margin: 0 0 4px;
  color: #8993a3;
  font-size: 12px;
}

.admin-card-heading h3,
.admin-section-title h3 {
  margin: 0;
  color: #273349;
  font-size: 19px;
}

.admin-card-heading > span {
  font-size: 24px;
}

.admin-section-title button {
  border: 0;
  background: transparent;
  color: #2f80ed;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.attendance-content {
  display: flex;
  min-height: 190px;
  align-items: center;
  justify-content: space-around;
  gap: 28px;
}

.attendance-circle {
  display: flex;
  width: 155px;
  height: 155px;
  min-width: 155px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: conic-gradient(#27ae60 0% 91%, #edf1f5 91% 100%);
}

.attendance-circle > div {
  display: flex;
  width: 112px;
  height: 112px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #ffffff;
}

.attendance-circle strong {
  color: #26354b;
  font-size: 28px;
}

.attendance-circle span {
  margin-top: 4px;
  color: #8993a3;
  font-size: 12px;
}

.attendance-details {
  display: flex;
  min-width: 190px;
  flex-direction: column;
  gap: 16px;
}

.attendance-details > div {
  display: grid;
  grid-template-columns: 12px 1fr auto;
  align-items: center;
  gap: 10px;
}

.attendance-details p {
  margin: 0;
  color: #697689;
  font-size: 13px;
}

.attendance-details strong {
  color: #273349;
  font-size: 14px;
}

.attendance-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.present-dot {
  background: #27ae60;
}

.absent-dot {
  background: #eb5757;
}

.faculty-dot {
  background: #2f80ed;
}

.performance-list {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.performance-item > div:first-child {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.performance-item span,
.performance-item strong {
  font-size: 13px;
}

.performance-item span {
  color: #65748b;
}

.performance-item strong {
  color: #25344a;
}

.performance-bar {
  height: 9px;
  overflow: hidden;
  border-radius: 10px;
  background: #eef1f5;
}

.performance-bar span {
  display: block;
  height: 100%;
  border-radius: 10px;
  background: linear-gradient(90deg, #23395d, #4c78b8);
}

.admin-table-wrapper {
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  min-width: 740px;
  border-collapse: collapse;
}

.admin-table th,
.admin-table td {
  padding: 14px 12px;
  border-bottom: 1px solid #edf0f4;
  color: #5f6e82;
  font-size: 12px;
  text-align: left;
}

.admin-table th {
  background: #f8f9fc;
  color: #7c8798;
  font-weight: 600;
}

.student-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.student-cell > div {
  display: flex;
  width: 34px;
  height: 34px;
  min-width: 34px;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #e8effa;
  color: #29486f;
  font-weight: 700;
}

.student-cell strong {
  color: #344156;
  font-size: 12px;
}

.student-status {
  display: inline-block;
  min-width: 65px;
  padding: 6px 9px;
  border-radius: 20px;
  text-align: center;
  font-size: 10px;
  font-weight: 700;
}

.active-status {
  background: #e7f8ed;
  color: #219653;
}

.pending-status {
  background: #fff3df;
  color: #d68118;
}

.notice-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.notice-item {
  display: flex;
  gap: 12px;
  padding-bottom: 17px;
  border-bottom: 1px solid #edf0f4;
}

.notice-item:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.notice-icon {
  display: flex;
  width: 38px;
  height: 38px;
  min-width: 38px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #fff2e5;
}

.notice-item strong {
  color: #344156;
  font-size: 13px;
}

.notice-item p {
  margin: 5px 0 7px;
  color: #7d8999;
  font-size: 11px;
  line-height: 1.5;
}

.notice-item span {
  color: #a0a8b4;
  font-size: 10px;
}

.fee-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.fee-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 14px;
  border-radius: 12px;
  background: #f8f9fc;
}

.fee-student {
  display: flex;
  align-items: center;
  gap: 11px;
}

.fee-student > div {
  display: flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #e8effa;
  color: #29486f;
  font-weight: 700;
}

.fee-student strong,
.fee-student small {
  display: block;
}

.fee-student strong {
  color: #344156;
  font-size: 12px;
}

.fee-student small {
  margin-top: 4px;
  color: #8993a3;
  font-size: 10px;
}

.fee-amount {
  text-align: right;
}

.fee-amount strong,
.fee-amount span {
  display: block;
}

.fee-amount strong {
  color: #eb5757;
  font-size: 13px;
}

.fee-amount span {
  margin-top: 4px;
  color: #8993a3;
  font-size: 10px;
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.quick-actions-grid button {
  display: flex;
  min-height: 105px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px;
  border: 1px solid #e8ecf2;
  border-radius: 13px;
  background: #f9fafc;
  color: #41536d;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s ease;
}

.quick-actions-grid button span {
  font-size: 22px;
}

.quick-actions-grid button:hover {
  transform: translateY(-3px);
  border-color: #b9cae1;
  background: #eef4fb;
}

.admin-overlay {
  display: none;
}

@media (max-width: 1200px) {
  .admin-stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .admin-middle-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 992px) {
  .admin-sidebar {
    transform: translateX(-100%);
  }

  .admin-sidebar-open {
    transform: translateX(0);
  }

  .sidebar-close-button {
    display: block;
  }

  .admin-overlay {
    position: fixed;
    inset: 0;
    z-index: 900;
    display: block;
    border: 0;
    background: rgba(16, 25, 40, 0.55);
  }

  .admin-main {
    margin-left: 0;
  }

  .mobile-menu-button {
    display: flex;
  }

  .admin-bottom-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .admin-main {
    padding: 16px;
  }

  .admin-header {
    padding: 12px 14px;
  }

  .admin-profile-text {
    display: none;
  }

  .admin-welcome-card {
    align-items: flex-start;
    flex-direction: column;
    padding: 24px;
  }

  .admin-welcome-card h2 {
    font-size: 23px;
  }

  .admin-stats-grid,
  .admin-overview-grid {
    grid-template-columns: 1fr;
  }

  .attendance-content {
    flex-direction: column;
  }

  .quick-actions-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .admin-main {
    padding: 12px;
  }

  .admin-header-left h1 {
    font-size: 20px;
  }

  .admin-stat-card,
  .admin-card {
    padding: 18px;
  }

  .fee-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .fee-amount {
    text-align: left;
  }

  .quick-actions-grid {
    grid-template-columns: 1fr;
  }
}
"@

Set-Content -Path ".\src\pages\AdminDashboard\AdminDashboard.css" -Value $css -Encoding UTF8
Write-Host "AdminDashboard CSS created successfully." -ForegroundColor Green
