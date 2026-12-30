from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class AuthApiTests(APITestCase):
    def test_register_login_me_refresh_and_logout(self):
        # Register
        reg = self.client.post(
            "/api/v1/auth/register/",
            {
                "fullName": "Arjun Mehta",
                "email": "arjun@autovogue.test",
                "phone": "+91 98200 11111",
                "password": "StrongPassword#2026",
            },
            format="json",
        )
        self.assertEqual(reg.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", reg.data)
        self.assertIn("refresh", reg.data)
        self.assertEqual(reg.data["user"]["fullName"], "Arjun Mehta")

        # Duplicate email blocked
        dup = self.client.post(
            "/api/v1/auth/register/",
            {
                "fullName": "Arjun Duplicate",
                "email": "arjun@autovogue.test",
                "password": "StrongPassword#2026",
            },
            format="json",
        )
        self.assertEqual(dup.status_code, status.HTTP_400_BAD_REQUEST)

        # Invalid login blocked
        bad_login = self.client.post(
            "/api/v1/auth/login/",
            {"email": "arjun@autovogue.test", "password": "WrongPassword123!"},
            format="json",
        )
        self.assertEqual(bad_login.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid login
        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": "arjun@autovogue.test", "password": "StrongPassword#2026"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
        access = login.data["access"]
        refresh = login.data["refresh"]

        # Unauthenticated /me/ rejected
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated /me/ read + patch
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        me = self.client.get("/api/v1/auth/me/")
        self.assertEqual(me.status_code, status.HTTP_200_OK)
        self.assertEqual(me.data["phone"], "+91 98200 11111")

        upd = self.client.patch(
            "/api/v1/auth/me/",
            {"city": "Bengaluru", "preferredBrand": "Porsche"},
            format="json",
        )
        self.assertEqual(upd.status_code, status.HTTP_200_OK)
        self.assertEqual(upd.data["city"], "Bengaluru")
        self.assertEqual(upd.data["preferredBrand"], "Porsche")

        # Logout blacklists refresh token
        out = self.client.post("/api/v1/auth/logout/", {"refresh": refresh}, format="json")
        self.assertEqual(out.status_code, status.HTTP_200_OK)

        # Reusing blacklisted refresh token fails
        self.client.credentials()
        ref = self.client.post("/api/v1/auth/token/refresh/", {"refresh": refresh}, format="json")
        self.assertEqual(ref.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_password_reset_flow(self):
        user = User.objects.create_user(
            username="driver@autovogue.test",
            email="driver@autovogue.test",
            password="OldPassword#2026",
        )
        req = self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": "nonexistent@autovogue.test"},
            format="json",
        )
        # Neutral 200 avoids enumeration
        self.assertEqual(req.status_code, status.HTTP_200_OK)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)
        confirm = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {"uid": uid, "token": token, "password": "NewPassword#2027"},
            format="json",
        )
        self.assertEqual(confirm.status_code, status.HTTP_200_OK)
        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": "driver@autovogue.test", "password": "NewPassword#2027"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)
