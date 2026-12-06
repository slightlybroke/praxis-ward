import os
import unittest


class NoLiveKeysInTests(unittest.TestCase):
    """Importing the app in a test run must not load live service keys."""

    def test_env_is_not_loaded(self):
        before = dict(os.environ)
        import server

        server._load_env()
        for key in ("SARVAM_API_KEY", "GEMINI_API_KEY", "AGORA_APP_ID"):
            self.assertEqual(os.environ.get(key), before.get(key), key)


if __name__ == "__main__":
    unittest.main()
