import sys, types, unittest
from unittest.mock import MagicMock
for name, attr in [
    ('langchain_core.documents','Document'),
    ('langchain_text_splitters','RecursiveCharacterTextSplitter'),
    ('langchain_chroma','Chroma'),
    ('langchain_community.embeddings','HuggingFaceEmbeddings'),
    ('langchain_core.prompts','ChatPromptTemplate'),
]:
    module = types.ModuleType(name)
    setattr(module, attr, MagicMock())
    sys.modules[name] = module
from Video import embeddings

class EmbeddingsTests(unittest.TestCase):
    def test_each_video_has_unique_ephemeral_collection(self):
        embeddings.Chroma.from_documents.reset_mock()
        embeddings.generate_embeddings('video one')
        embeddings.generate_embeddings('video two')
        first, second = embeddings.Chroma.from_documents.call_args_list
        self.assertNotEqual(first.kwargs['collection_name'], second.kwargs['collection_name'])
        self.assertNotIn('persist_directory', first.kwargs)
        self.assertNotIn('persist_directory', second.kwargs)
    def test_empty_transcript_rejected(self):
        with self.assertRaises(ValueError):
            embeddings.generate_embeddings('   ')

if __name__ == '__main__':
    unittest.main()
