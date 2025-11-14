import { useState, useEffect } from 'react'
import './App.css'

// Use environment variable or default to local IP
const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://10.19.217.109:3000').trim()

function App() {
  const [tagId, setTagId] = useState('')
  const [targetUrl, setTargetUrl] = useState('')
  const [mappings, setMappings] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editUrl, setEditUrl] = useState('')

  // Fetch all mappings on component mount
  useEffect(() => {
    fetchMappings()
  }, [])

  const fetchMappings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/list`)
      const data = await response.json()
      setMappings(data.mappings || [])
    } catch (error) {
      console.error('Error fetching mappings:', error)
      setMessage('Error loading mappings')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    // Trim whitespace from inputs
    const trimmedId = tagId.trim()
    const trimmedUrl = targetUrl.trim()

    try {
      const response = await fetch(`${API_BASE_URL}/api/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: trimmedId, url: trimmedUrl }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`✓ Mapping saved: ${trimmedId} → ${trimmedUrl}`)
        setTagId('')
        setTargetUrl('')
        fetchMappings()
      } else {
        setMessage(`✗ Error: ${data.message || 'Failed to save mapping'}`)
      }
    } catch (error) {
      console.error('Error saving mapping:', error)
      setMessage('✗ Network error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm(`Delete mapping for tag "${id}"?`)) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/delete/${id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setMessage(`✓ Deleted mapping: ${id}`)
        fetchMappings()
      } else {
        setMessage(`✗ Error deleting mapping`)
      }
    } catch (error) {
      console.error('Error deleting mapping:', error)
      setMessage('✗ Network error')
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setMessage(`✓ Copied: ${text}`)
    setTimeout(() => setMessage(''), 2000)
  }

  const startEdit = (mapping) => {
    setEditingId(mapping.id)
    setEditUrl(mapping.url)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditUrl('')
  }

  const saveEdit = async (id) => {
    const trimmedUrl = editUrl.trim()

    if (!trimmedUrl) {
      setMessage('✗ URL cannot be empty')
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/update`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, url: trimmedUrl }),
      })

      const data = await response.json()

      if (response.ok) {
        setMessage(`✓ Updated: ${id} → ${trimmedUrl}`)
        setEditingId(null)
        setEditUrl('')
        fetchMappings()
      } else {
        setMessage(`✗ Error: ${data.message || 'Failed to update mapping'}`)
      }
    } catch (error) {
      console.error('Error updating mapping:', error)
      setMessage('✗ Network error')
    }
  }

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>NFC Redirect Manager</h1>
          <p className="subtitle">Manage your NFC tag redirects</p>
        </header>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="tagId">Tag ID</label>
            <input
              type="text"
              id="tagId"
              value={tagId}
              onChange={(e) => setTagId(e.target.value)}
              placeholder="e.g., my-tag-001"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="targetUrl">Target URL</label>
            <input
              type="url"
              id="targetUrl"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving...' : 'Save Mapping'}
          </button>

          {message && (
            <div className={`message ${message.startsWith('✗') ? 'error' : 'success'}`}>
              {message}
            </div>
          )}
        </form>

        {mappings.length > 0 && (
          <div className="mappings-section">
            <h2>Current Mappings</h2>
            <div className="mappings-list">
              {mappings.map((mapping) => (
                <div key={mapping.id} className="mapping-item">
                  <div className="mapping-info">
                    <div className="mapping-id">
                      <strong>{mapping.id}</strong>
                    </div>

                    {editingId === mapping.id ? (
                      <div className="edit-form">
                        <input
                          type="url"
                          value={editUrl}
                          onChange={(e) => setEditUrl(e.target.value)}
                          placeholder="https://example.com"
                          className="edit-input"
                          autoFocus
                        />
                        <div className="edit-actions">
                          <button
                            className="btn-save"
                            onClick={() => saveEdit(mapping.id)}
                          >
                            Save
                          </button>
                          <button
                            className="btn-cancel"
                            onClick={cancelEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="mapping-url">
                          <a href={mapping.url} target="_blank" rel="noopener noreferrer">
                            {mapping.url}
                          </a>
                          <button
                            className="btn-edit"
                            onClick={() => startEdit(mapping)}
                            title="Edit URL"
                          >
                            Edit
                          </button>
                        </div>
                        <div className="mapping-tag-url">
                          <code>{API_BASE_URL}/tag/{mapping.id}</code>
                          <button
                            className="btn-copy"
                            onClick={() => copyToClipboard(`${API_BASE_URL}/tag/${mapping.id}`)}
                            title="Copy tag URL"
                          >
                            Copy
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(mapping.id)}
                    title="Delete mapping"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
