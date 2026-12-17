import { DialogueEntryForm } from '@/app/transcriptions/[transcriptionId]/TranscriptionTab/TranscriptionTab'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DialogueEntry } from '@/lib/client'
import { PenIcon } from 'lucide-react'
import posthog from 'posthog-js'
import { useCallback, useState } from 'react'
import { useFormContext } from 'react-hook-form'

export const SpeakerNamePopover = ({
  entry,
  index,
  update,
  saveTranscription,
}: {
  entry: DialogueEntryForm['entries'][0]
  index: number
  update: (index: number, entry: DialogueEntryForm['entries'][0]) => void
  saveTranscription: (data: { entries: DialogueEntry[] }) => Promise<void>
}) => {
  const [open, setOpen] = useState(false)
  const { getValues } = useFormContext<DialogueEntryForm>()
  const [newName, setNewName] = useState(entry.speaker)

  const handleUpdateAll = useCallback(() => {
    const updatedEntries = getValues('entries').map((e) =>
      e.speaker === entry.speaker ? { ...e, speaker: newName } : e
    )
    updatedEntries.forEach((e, i) => {
      if (e.speaker === newName && getValues('entries')[i].speaker === entry.speaker) {
        update(i, e)
      }
    })
    posthog.capture('speaker_name_edited_in_transcript', {
      update_type: 'all_occurances',
    })
    saveTranscription({ entries: updatedEntries })
  }, [entry.speaker, getValues, newName, update, saveTranscription])

  const handleUpdateSingle = useCallback(
    (index: number) => () => {
      const updatedEntry = { ...entry, speaker: newName }
      update(index, updatedEntry)
      setOpen(false)
      posthog.capture('speaker_name_edited_in_transcript', {
        update_type: 'single_occurrence',
        entry_index: index,
      })
      const updatedEntries = getValues('entries').map((e, i) =>
        i === index ? updatedEntry : e
      )
      saveTranscription({ entries: updatedEntries })
    },
    [entry, newName, update, getValues, saveTranscription]
  )

  return (
    <Popover open={open} onOpenChange={(open) => setOpen(open)}>
      <PopoverTrigger asChild>
        <div
          className="group flex max-w-[200px] min-w-[100px] cursor-pointer items-start space-x-1"
          onClick={() => setOpen(true)}
        >
          <PenIcon className="mt-1 size-4 shrink-0 text-gray-400 transition-colors group-hover:text-blue-500" />
          <span className="font-bold break-words group-hover:text-blue-500">
            {entry.speaker}:
          </span>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="leading-none font-medium">Edit Speaker Name</h4>
            <p className="text-muted-foreground text-sm">
              Update either this occurrence or all occurrences of &apos;
              {entry.speaker}&apos;:
            </p>
          </div>
          <div className="grid gap-2">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="col-span-3"
            />
            <div className="">
              <Button onClick={handleUpdateSingle(index)} variant="outline">
                Update this occurrence
              </Button>
              <Button className="mt-2" onClick={handleUpdateAll}>
                Update all occurrences
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
