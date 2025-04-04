'use client'
import { updatePersona } from '../backend/database/persona.ts'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPersona, groupPersonas, listPersonas } from '../backend/database/persona.ts'

import { generateImage } from '../backend/utils/imageApi.ts'
import { listPersonasByGroup } from '../backend/database/persona.ts'

import { PersonaCard } from '../components/PersonaCard.tsx'
import ProfileAvatar from '../components/ProfileAvatar.tsx'
import { listGroups, createGroup } from '../backend/database/group.ts'
import {
  base64ToBlob,
  loadPersonasFromFile,
} from '../backend/database/logic.ts'

function HomePage() {
  const inputRef = useRef(null)

  const [name, setName] = useState(null)
  const [profileDescription, setProfileDescription] = useState(null)
  const [otherDescription, setOtherDescription] = useState(null)
  const [originalFile, setOriginalFile] = useState(null)
  const [thumbFile, setThumbFile] = useState(null)
  const [extractionPrompt, setExtractionPrompt] = useState(null)
  const [formatExtractionPrompt, setFormatExtractionPrompt] = useState(null)
  const [chatPrompt, setChatPrompt] = useState(null)
  const [imageGenerationPrompt, setImageGenerationPrompt] = useState(null)
  const [imageGenModel, setImageGenModel] = useState(null)
  const personaId = 4; // replace with a valid persona ID from your database

  const [selectedImage, setSelectedImage] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)

  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [personas, setPersonas] = useState([])
  const [groups, setGroups] = useState([])
  const [selectedGroupId, setSelectedGroupId] = useState(null)
  const [groupedPersonas, setGroupedPersonas] = useState({})

  const [selectedFilterGroupId, setSelectedFilterGroupId] = useState('')
  const [filteredPersonas, setFilteredPersonas] = useState([])


  const fetchData = useCallback(async () => {
    const groupsData = await listGroups();
    const groupedData = await groupPersonas();
    const personas = await listPersonasByGroup(selectedFilterGroupId ? Number(selectedFilterGroupId) : null);
  
    console.log('Groups sorted by updated_at:', groupsData); // ✅ Debugging log
    console.log('Grouped personas:', groupedData); // ✅ Debugging log
  
    setGroups(groupsData);
    setGroupedPersonas(groupedData);
    setFilteredPersonas(personas);
  }, [selectedFilterGroupId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // useEffect(() => {
  //   fetchData()
  // }, [selectedFilterGroupId])

  const handleCreate = async () => {
    console.log(selectedGroupId)

    let finalThumbFile = thumbFile;

    // If no image provided, generate one
    if (!thumbFile) {
      try {
        setStatus('Generating image...');
        const generatedBlob = await generateImage(
          imageGenerationPrompt || name || 'default prompt',
          imageGenModel || 'dall-e-3'
        );
        finalThumbFile = generatedBlob;
        console.log("generated image ", finalThumbFile)
        setStatus('Image generated successfully.');
      } catch (err) {
        console.error('Error generating image:', err);
        setError('Failed to generate image.');
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true)
    await createPersona({
      name: name,
      other_description: otherDescription,
      profile_description: profileDescription,
      extraction_prompt: extractionPrompt,
      format_extraction_prompt: formatExtractionPrompt,
      thumb_file: finalThumbFile,
      original_file: originalFile,
      chat_prompt: chatPrompt,
      group_id: Number(selectedGroupId) ?? null,
    })
    // const res = await listPersonas()
    // setPersonas(res)

    await fetchData(); // ✅ Refresh data after creating persona

    setIsLoading(false)
  }

  const handleFiles = (event, type) => {
    const selectedFiles = event.target.files
    if (selectedFiles && selectedFiles[0]) {
      const reader = new FileReader()

      reader.onload = (e) => {
        if (typeof e.target?.result === 'string') {
          const blob = base64ToBlob(e.target.result)

          switch (type) {
            case 'image':
              setSelectedImage(e.target.result)
              setThumbFile(blob)
              break
            case 'file':
              setSelectedFile(e.target.result.name)
              setOriginalFile(blob)
              console.log(originalFile)
              break
            default:
              console.warn('Unknown file type')
          }
        }
      }

      reader.readAsDataURL(selectedFiles[0])
    }
    setTimeout(() => {
      event.target.value = ''
    }, 1000)
  }

  const handleInputClick = () => {
    if (inputRef.current) {
      inputRef.current.click()
    }
  }

  const handleCreateGroup = async () => {
    const newGroupName = prompt('Enter new group name:')
    if (newGroupName) {
      await createGroup(newGroupName)
        .then(async (newGroup) => {
          await listGroups()
          setGroups([...groups, newGroup])
          setSelectedGroupId(newGroup.id)
        })
        .catch((err) => {
          console.error(err)
        })
    }
  }
  // const handleCreateGroup = async () => {
  //   const newGroupName = prompt('Enter new group name:')
  //   if (newGroupName) {
  //     await createGroup(newGroupName)
  //     await fetchGroups()
  //   }
  // }

  const fetchGroups = async () => {
    const groupsData = await listGroups()
    setGroups(groupsData)
  }

  const fetchFilteredPersonas = async (groupId) => {
    const personas = await listPersonasByGroup(groupId ? Number(groupId) : null)
    setFilteredPersonas(personas)
  }

  // useEffect(() => {
  //   const fetchData = async () => {
  //     const res = await listPersonas()
  //     const groupsData = await listGroups()
  //     const groupedData = await groupPersonas()


  //     console.log('🚀 ~ fetchData ~ groups:', groupsData)
  //     console.log('🚀 ~ fetchData ~ res:', res)
  //     setGroupedPersonas(groupedData)
  //     setPersonas(res)
  //     setGroups(groupsData)
  //   }
  //   fetchData()
  // }, [])


  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '2rem',
        backgroundColor: '#E7E7E7',
        minHeight: '100vh',
        height: '100vh', // fixed height to viewport
        overflow: 'hidden', // prevent overall page scroll
      }}
    >
      <form
        onSubmit={(e) => {
          e?.preventDefault()
          handleCreate()
        }}
        style={{
          padding: '16px 8px',
          gridColumn: '1',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          backgroundColor: '#fff',
          overflowY: 'auto', // scrollable form if content overflows
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '5px',
            justifyContent: 'center',
          }}
        >
          <ProfileAvatar
            imgSrc={selectedImage}
            onClick={handleInputClick}
            hasAction={true}
            onClear={(event) => {
              event?.preventDefault()
              setThumbFile(null)
              setOriginalFile(null)
              setSelectedImage(null)
            }}
            clearable={true}
          />
          <input
            ref={inputRef}
            type="file"
            accept=".jpg, .jpeg, .png"
            style={{ display: 'none' }}
            onChange={(event) => {
              handleFiles(event, 'image')
            }}
          />
          <label style={{ fontWeight: 'bold' }}>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
            placeholder="Enter name"
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>Description:</label>
          <input
            type="text"
            value={otherDescription}
            onChange={(e) => setOtherDescription(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
            placeholder="Enter name"
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>Group:</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <select
              value={selectedGroupId || ''}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              disabled={isLoading}
              style={{
                padding: '8px',
                fontSize: '16px',
                borderRadius: '4px',
                border: '1px solid #ccc',
                flexGrow: 1,
              }}
            >
              <option value="">Select a group</option>
              {groups.length > 0 ? (
                groups.map((group) => (
                  <option
                    key={group.id || `group-${group.name}`}
                    value={group.id}
                  >
                    {group.name}
                  </option>
                ))
              ) : (
                <option key="no-groups" value="" disabled>
                  No groups available
                </option>
              )}
            </select>
            <button
              type="button"
              onClick={handleCreateGroup}
              style={{
                padding: '8px 12px',
                fontSize: '16px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              New Group
            </button>
          </div>
        </div>
        <label style={{ fontWeight: 'bold' }}>Image:</label>
        <input
          type="file"
          accept=".jpeg, .jpg, .png"
          onChange={(event) => {
            handleFiles(event, 'file')
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>Profile Description:</label>
          <input
            type="text"
            value={profileDescription}
            onChange={(e) => setProfileDescription(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <label style={{ fontWeight: 'bold' }}>Prompts:</label>
          <input
            type="text"
            value={extractionPrompt}
            onChange={(e) => setExtractionPrompt(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
          <input
            type="text"
            value={formatExtractionPrompt}
            onChange={(e) => setFormatExtractionPrompt(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
          <input
            type="text"
            value={chatPrompt}
            onChange={(e) => setChatPrompt(e.target.value)}
            disabled={isLoading}
            style={{
              padding: '8px',
              fontSize: '16px',
              borderRadius: '4px',
              border: '1px solid #ccc',
            }}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: '12px',
            fontSize: '16px',
            backgroundColor: isLoading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {isLoading ? 'Generating...' : 'Create Persona'}
        </button>
      </form>

      <div style={{ gridColumn: '2/5', overflowY: 'auto', padding: '16px' }}>
        <select value={selectedFilterGroupId} onChange={(e) => setSelectedFilterGroupId(e.target.value)}>
          <option value="">All Groups</option>
          {groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}
          <option value="null">Ungrouped</option>
        </select>
        <div>
          <button
            onClick={async () => {
              if (!personaId) {
                alert('No persona available to update.');
                return;
              }

              await updatePersona(personaId, { name: 'Updated Persona latest 4' });
              await fetchData(); // ✅ Refresh data after updating
            }}
          >
            Test Update Persona
          </button>
          <h2 style={{ margin: 0 }}>List of Personas</h2>
          <button
            type="button"
            onClick={() => document.getElementById('hiddenJsonInput').click()}
            style={{
              position: 'static',
              padding: '8px 12px',
              fontSize: '16px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Import JSON
          </button>

          {groups.map((group) => {
            const groupId = group.id;
            const groupData = groupedPersonas[groupId];

            if (!groupData || !groupData.personas.length) return null;

            return (
              <div key={groupId}>
                <h3>{groupData.groupName}</h3>
                <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: 'repeat(4, 1fr)' }}>
                  {groupData.personas.map((persona) => (
                    <PersonaCard key={persona.id} persona={persona} fetch={fetchData} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
        

      <input
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        id="hiddenJsonInput"
        onChange={async (event) => {
          const file = event.target.files?.[0]
          if (!file) return

          try {
            await loadPersonasFromFile(file)
            const res = await listPersonas()
            setPersonas(res)
          } catch (error) {
            console.error('Error importing personas:', error)
          } finally {
            event.target.value = ''
          }
        }}
      />
      {/* <button
        type="button"
        onClick={() => document.getElementById('hiddenJsonInput').click()}
        style={{
          position: 'absolute',
          right: '32px',
          bottom: '80px',
          padding: '8px 12px',
          fontSize: '16px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
        }}
      >
        Import JSON
      </button> */}
    </div>
    
  )
}

export default HomePage
