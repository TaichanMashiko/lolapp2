// In a production environment, these should be environment variables.
// For this prototype/handover, we are using the provided credentials.

export const APP_NAME = "LoL Mindset Tracker";

// Gemini Config
export const GEMINI_API_KEY = process.env.API_KEY || "AIzaSyAgUbQqcNGsvIqHtic02zLQux6-HDIkpqQ"; // Using provided key
export const GEMINI_MODEL = "gemini-3-pro-preview";

// Google Sheets Service Account Config
export const SHEET_ID = "1A3tjpUcgwqQYn_N7wKR43BdusS3sJ0F272NZ3Ll_KpQ";
export const SERVICE_ACCOUNT_EMAIL = "lolapp@lolapp-484403.iam.gserviceaccount.com";

// The private key needs to be properly formatted for jsrsasign
export const PRIVATE_KEY = `-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQD8VDcWgaQb8A5P
3ab6VJARww7WmqjIR0xJeN1KZEZdpFtrX+TmEzg/PbEqqkl5kb6yoBQn7fjmcLnB
wMvIkuB8cPVOmT0PX+kr4+XXW3SbRQqsvFdAf8ofZMmFvtFwpr89x7y5seBHCPeO
SV+Q6dI4lxdHjgEeLQCofXRUaetjaJj+FPambEyFfqYdh/tVhKfiimYDMXUZANap
hKuNBEnpLnmkNrfYCYjU2XjrtDpMxRCbIwheCQyKPStwkaCMnP8tWTa1hVlKK/e9
7AywcQsFRhJN92x/PzEj5LViG29QMcOLg0e4FxJjywVvdtdmfzdN961gbe8lgcTQ
O+53aLubAgMBAAECggEAUx+VFDN58gAnXtUIfF/eJBPLcBP79RpTvcJ0t9yHt7J8
sUciW07KkT7L/d+iG8vQ8/w7F5pUC+nnr7XJDBaioCwAC7f8fvOcFyrY3RSSOdJJ
PXVAEw3l8mib4JTnXwJ3bq09dTjtRslj7/oo4s68Q4s2jopvwNaXaGoHqAVKl3DG
vRfBKfY/DiUSJsMBrTfFnEDGGJTvVJ1dDvOwOppUInBrIeg/+f00z5or3rqtBkcH
D+XaUZ9nwtgNMvKj9SWOCmlGxTKWCwD00XB4QzUKic2S/VVYm/EkQjfPANCr9ZaH
XWNdWRWExoDwBUTAkrhJb7v66XYoTXtAx/59EQGilQKBgQD/IB5oC9Aja8FWZpoB
5tKzqi3EcuTSaw3FgNu7YpAJ76m3lVLUry28Jy7zFi9+ApCNj5VTAGjdYNoi4fYc
KpxiyaGtM8IzmL12cxHx111jNPN8c0R88WTpHVRLtkqPIJFRcD7UjDwbvO0VA/sz
ffAK5k37mDzg6YTw/UT4Xq+1hQKBgQD9MaRzrbzGU/DskCvM+bz3P958U5gLhiEa
J69GHkUMP6NR+F43wse3EHC0k/UKuoILeUv6p+9LLybhFUO06B4oaRu/52zeTaHN
nwCG7xe/2drTbpbPZ5paxK0tPkd0XhpRoSYlG3g9F3ts/9wpw3JT9Ky0Xh5V0S3x
ypD5JmRmnwKBgQDrvTT7dTbtE+uBN6tE6JF3HF/P705KtEr0XZ4sJuXrmH3dOehg
yEHdYuN6ENzvddU2SR90o6NCM/U8WEj+O81nZuKy1Wm0HYWsBqXlLtiHC+2U6Dm3
raJN2SEEGLwKRtCgTLRx1+bOxqLXUWdzbAI7QBV8zm4qcPy7ZXuueGeptQKBgQCd
9Th5iqw4tumZTCBnUm6XedsdiTFUDyvbm2J3xi6hg5oqa16sPvJFvRXzMlMvjEfR
TK0gBWD+cL46sf95f05BO8G6KXD8B0aod0fm5obUg99HBLlFT4c2lXjMvwvpB0Q4
JOcdQ1PyGRJBYCZET9ClnAGazRTzyPp23D8xkMgWVQKBgF9/SMs0u7vfU60CQlHh
njN36y/IrzfRL2kNLEl7kBRua2vePRuO+sQx5ChxwxXm6vFZ8MODa6sVHrCic+co
825riCeXHvsLZ43aOA/QQifjvoXb3iVx7eaB9Uuc0dTrQNZPtaRZw1rasNVb1Zjg
VeU0OJs21d8bWUi8sVSSziq9
-----END PRIVATE KEY-----`;

export const ROLES = ['Top', 'Jungle', 'Mid', 'ADC', 'Support'];
