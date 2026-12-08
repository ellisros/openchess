import type { Color } from 'chess.js'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PieceImg } from './Piece'

interface GameOverProps {
  open: boolean
  title: string
  sub: string
  winner: Color | null
  onViewBoard: () => void
  onNewGame: () => void
}

export function GameOverDialog({ open, title, sub, winner, onViewBoard, onNewGame }: GameOverProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onViewBoard()}>
      <DialogContent className="sm:max-w-xs" showCloseButton={false}>
        <DialogHeader className="items-center text-center">
          <div className="mb-2 grid size-14 place-items-center rounded-md bg-secondary ring-1 ring-border">
            {winner ? <PieceImg color={winner} type="k" className="size-10" /> : <span className="font-display text-2xl italic">½</span>}
          </div>
          <DialogTitle className="font-display text-2xl font-medium">{title}</DialogTitle>
          <DialogDescription>{sub}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button variant="outline" onClick={onViewBoard}>View board</Button>
          <Button onClick={onNewGame}>New game</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface ConfirmProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function NewGameConfirm({ open, onOpenChange, onConfirm }: ConfirmProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl font-medium">Abandon this game?</AlertDialogTitle>
          <AlertDialogDescription>The game in progress will be lost. Games are not saved.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep playing</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>New game</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
