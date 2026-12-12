import unittest
from search import answer, examples, retrieve


class TranscriptTests(unittest.TestCase):
    def setUp(self):
        self.clips = examples()

    def test_top_hit(self):
        for question, expected in [
            ("When is the first ferry?", ["harbor", "01:16"]),
            ("When does the last airport train leave?", ["rail", "00:51"]),
            ("Where is the night market moving?", ["market", "00:14"]),
            ("متى يفتح السوق الليلي؟", ["market", "02:01"]),
            ("متى تغادر العبارة الأولى؟", ["harbor", "02:48"]),
            ("Can vendors reserve a stall?", ["market", "01:28"]),
        ]:
            with self.subTest(question=question):
                self.assertEqual(retrieve(question, self.clips, 1)[0][:2], expected)

    def test_no_hits_skip_model(self):
        for q in ("", "the?", "snowfall", '"* AND NOT ('):
            self.assertEqual(answer(q, self.clips, "mock", lambda *_: self.fail()),
                             "No matching excerpts.")

    def test_reject_unretrieved_source(self):
        with self.assertRaisesRegex(ValueError, "Invalid citations"):
            answer("ferry", self.clips, "mock", lambda *_: {"answer": "X", "sources": ["rail@00:18"]})

    def test_show_original_quote(self):
        reply = answer("first ferry", self.clips, "mock",
                       lambda *_: {"answer": "06:45", "sources": ["harbor@01:16"]})
        self.assertIn("[harbor@01:16] The first ferry", reply)

    def test_abstention(self):
        self.assertEqual(answer("ferry price", self.clips, "mock", lambda *_: {"sources": []}),
                         "Insufficient evidence.")
