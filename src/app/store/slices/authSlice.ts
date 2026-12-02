import { errorSummary } from "@/lib/safeLog";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AppDispatch } from "../store";
import { getCurrentUser, loginApi, LoginRequest, registerSelfApi, RegisterRequest, User } from "@/app/api/backend/auth";

interface AuthState {
	user: User | null;
	loading: boolean;
	error: string | null;
	isAuthenticated: boolean;
}

const initialState: AuthState = {
	user: null,
	loading: true, // Start with loading true on initial load
	error: null,
	isAuthenticated: false,
};

const authSlice = createSlice({
	name: "auth",
	initialState,
	reducers: {
		loginStart(state) {
			state.loading = true;
			state.error = null;
		},
		loginSuccess(state, action: PayloadAction<User>) {
			state.loading = false;
			state.user = action.payload;
			state.isAuthenticated = true;
			state.error = null;
		},
		// Phase 7D: the password was right; the admin's authenticator code is needed next.
		loginNeedsCode(state) {
			state.loading = false;
			state.error = null;
			state.isAuthenticated = false;
			state.user = null;
		},
		loginFailure(state, action: PayloadAction<string>) {
			state.loading = false;
			state.error = action.payload;
			state.isAuthenticated = false;
			state.user = null;
		},
		logout(state) {
			state.user = null;
			state.isAuthenticated = false;
			state.loading = false;
			state.error = null;
			localStorage.removeItem("token");
		},
		setUser(state, action: PayloadAction<User | null>) {
			state.user = action.payload;
			state.isAuthenticated = !!action.payload;
			state.loading = false;
			state.error = null;
		},
		// Add a new action to handle fetch start
		fetchUserStart(state) {
			state.loading = true;
			state.error = null;
		}
	},
});

export const {
	loginStart,
	loginSuccess,
	loginFailure,
	loginNeedsCode,
	logout,
	setUser,
	fetchUserStart
} = authSlice.actions;

export default authSlice.reducer;

// =====================
// Thunk: Login
// =====================
// Returns "code" when the admin must enter an authenticator code next (Phase 7D).
export const loginThunk =
	(body: LoginRequest) => async (dispatch: AppDispatch): Promise<"ok" | "code" | "failed"> => {
		try {
			dispatch(loginStart());
			const res = await loginApi(body);

			if (res && res.data && res.data.twoFactorRequired === true) {
				dispatch(loginNeedsCode());
				return "code";
			}
			if (res && res.data && res.data.user && res.data.token) {
				dispatch(loginSuccess(res.data.user));
				localStorage.setItem("token", res.data.token);
				return "ok";
			}
			dispatch(loginFailure(res.message));
			return "failed";
		} catch (error) {
			dispatch(loginFailure("Login failed"));
			return "failed";
		}
	};

// =====================
// Thunk: Register (public "Let's Talk" sign-up) — the server signs the new client in, so the
// session is stored exactly as after a login. Returns the server's reply for the form to show.
// =====================
export const registerThunk =
	(body: RegisterRequest) => async (dispatch: AppDispatch): Promise<{ ok: boolean; status: number; message: string }> => {
		try {
			const res = await registerSelfApi(body);
			if (res && res.success && res.data) {
				localStorage.setItem("token", res.data.token);
				dispatch(loginSuccess(res.data.user));
				return { ok: true, status: res.statusCode, message: res.message };
			}
			return { ok: false, status: res?.statusCode ?? 0, message: res?.message || "We couldn't create your account. Please try again." };
		} catch {
			return { ok: false, status: 0, message: "We couldn't create your account. Please try again." };
		}
	};

// =====================
// Thunk: Fetch User (on refresh or first load)
// =====================
export const fetchUser = () => async (dispatch: AppDispatch) => {
	try {
		dispatch(fetchUserStart()); // Use the specific action for fetch start

		const res = await getCurrentUser();

		if (res && res.data) {
			dispatch(setUser(res.data));
		} else {
			dispatch(setUser(null));
		}
	} catch (error) {
		console.error("Failed to fetch user:", errorSummary(error));
		dispatch(setUser(null)); // Set user to null instead of loginFailure
	}
};