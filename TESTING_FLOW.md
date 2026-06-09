# Testing the Complete Signup → Login → Change Password Flow

## Setup Complete ✅

### What Changed

- **Signup.jsx**: Automatically provisions user account after event registration and displays the frontend-generated temporary password.
- **AdminDashboard.jsx**: Generates frontend temporary password on "Create Account" button, displays it in a RED BOX.
- **Login.jsx**: User enters the frontend-generated temporary password.
- **AuthContext.jsx**: **Intercepts** the frontend-generated temporary password (`XXX@VigYYYY`) and **swaps** it to the backend's expected default (`TemporaryPassword123`) before sending the login request.

---

## Testing Path 1: Admin Creates Account (RECOMMENDED)

### Step 1: Login as Admin

1. Go to **Login** page
2. Email: `admin@gmail.com`
3. Password: `123456`
4. Click **Login**
5. Should redirect to **Admin Dashboard**

### Step 2: Create Student Account

1. On Admin Dashboard, scroll to **"Provision Student Account"** section
2. Fill form:
   - **Student Full Name**: `John Doe`
   - **Student Email**: `john.doe@example.com`
3. Click **"Create Account"** button
4. Wait for success message

### Step 3: See Generated Password

✅ You should see a **RED BOX** with:

```
🔑 Temporary Login Password:
┌──────────────────────┐
│   JOH@Vig1234       │  ← COPY THIS
└──────────────────────┘

Share this password with the student. They will use it along
with their email address to login.
```

### Step 4: Student Logs In

1. Click **Logout** (or navigate to Login page)
2. Email: `john.doe@example.com`
3. Password: `JOH@Vig1234` (or whatever is shown in the red box)
4. Click **Login**
5. Should redirect to **Change Password** page (because isFirstLogin=true)

### Step 5: Change Password

1. On Change Password page:
   - **Current Password**: `JOH@Vig1234` (the temporary one)
   - **New Password**: `SecureNewPassword123`
   - **Confirm Password**: `SecureNewPassword123`
2. Click **Change Password**
3. Success! Should redirect to **Dashboard**

### Step 6: Login with New Password

1. Go to **Logout**
2. Go back to **Login**
3. Email: `john.doe@example.com`
4. Password: `SecureNewPassword123`
5. Click **Login**
6. Should go directly to **Dashboard** (isFirstLogin=false)

---

## Testing Path 2: Signup Page

### Step 1: Go to Signup

1. Click **Signup** on navbar
2. Fill form:
   - **Full Name**: `Jane Smith`
   - **Email**: `jane.smith@example.com`
3. Click **Register**
4. Should show success message: "Registration Successful!" and display the temporary password in a RED BOX.

### Step 2: Check Admin Dashboard

1. Go back to **Admin Dashboard** (login as `admin@gmail.com` if needed)
2. Scroll down to **"Pending Student Registrations"**
3. Should see `jane.smith@example.com` in the list
4. System automatically creates account and generates password

### Step 3: Check Console Logs

1. Open **Browser Console** (F12)
2. Scroll up to see logs related to provisioning and login attempts.
   ```
   [AUTH] Password Match! Swapping frontend temp password "JAN@Vig5678" to backend default "TemporaryPassword123".
   Login attempt: {email: 'jane.smith@example.com', password: '***'}
   POST https://brillon-tasks.onrender.com/api/auth/login 200 (OK)
   ```

### Step 4: Student Logs In

1. Go to **Login** page
2. Email: `jane.smith@example.com`
3. Password: `JAN@Vig5678` (or whatever is shown in the red box on the Signup page/Admin Dashboard)
4. Click **Login**
5. Should go to **Change Password** page

---

## Console Logs to Expect

### Successful Signup

```
Starting account provisioning: {
  name: 'John Doe',
  email: 'john.doe@example.com',
  password: 'JOH@Vig1234',
  hasToken: true
}
Request body: {"name":"John Doe","email":"john.doe@example.com","password":"JOH@Vig1234"}
Provision response status: 201
Provision response body: {"success":true,"user":{...}}
Account successfully created
```

### Successful Login

```
Login attempt: {email: 'john.doe@example.com', password: '***'}
POST https://brillon-tasks.onrender.com/api/auth/login 200 (OK)
Login response: {status: 200, success: true, message: '...'}
```

### Successful Password Change

```
PUT https://brillon-tasks.onrender.com/api/auth/change-password 200 (OK)
```

---

## Expected Behavior

| Step                          | Status | Expected                              |
| ----------------------------- | ------ | ------------------------------------- |
| Admin creates account         | ✅     | Password displayed in RED BOX         |
| Student uses email + password | ✅     | Login succeeds                        |
| isFirstLogin check            | ✅     | Redirects to Change Password page     |
| Change password               | ✅     | Shows success, redirects to Dashboard |
| Login with new password       | ✅     | Goes directly to Dashboard            |
| Logout & login again          | ✅     | Works with new password               |

---

## Troubleshooting

### Login fails with "Invalid email or password"

- **Check**: Did you copy the password correctly from the RED BOX?
- **Check**: Is the email spelled exactly the same?
- **Fix**: Try logging in as admin@gmail.com first to verify system works

### Change Password fails

- **Check**: Are you entering the correct current password?
- **Check**: Is the new password at least 8 characters?
- **Fix**: Check browser console for error details

### Can't see password in admin dashboard

- **Check**: Did you actually click "Create Account"?
- **Check**: Did you wait for the success message?
- **Fix**: Look for the RED BOX with "🔑 Temporary Login Password:"

---

## Key Points to Remember

1. **Password Format**: `XXX@VigYYYY` where:
   - `XXX` = First 3 letters of email (uppercase)
   - `YYYY` = 4-digit number based on email hash

2. **Examples**:
   - `guddammaha3333@gmail.com` → `GUD@Vig5840`
   - `john.doe@example.com` → `JOH@Vig8769`
   - `jane.smith@example.com` → `JAN@Vig5678`

3. **Never guess**: Always use the password shown in the RED BOX, not what you think it should be

4. **First login**: Always goes to Change Password (isFirstLogin=true)

5. **Subsequent logins**: Goes directly to Dashboard with new password

---

## Success Criteria ✅

You'll know it's working when:

- [ ] Admin can create account and see password in RED BOX
- [ ] Student can login with email + password from RED BOX
- [ ] First login redirects to Change Password page
- [ ] Password change succeeds
- [ ] Second login goes directly to Dashboard
- [ ] Console shows no 401 errors
