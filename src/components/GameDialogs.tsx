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
  /** Online games have no rematch: the button goes home instead. */
  newGameLabel: string
  onViewBoard: () => void
  onNewGame: () => void
}

export function GameOverDialog({ open, title, sub, winner, newGameLabel, onViewBoard, onNewGame }: GameOverProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onViewBoard()}>
      <DialogContent className="sm:max-w-xs" showCloseButton={false}>
        <DialogHeader className="items-center text-center">
          <div className="mb-2 grid size-14 place-items-center rounded-lg bg-secondary ring-1 ring-border">
            {winner ? <PieceImg color={winner} type="k" className="size-10" /> : <span className="text-2xl font-semibold">½</span>}
          </div>
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
          <DialogDescription>{sub}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button variant="outline" onClick={onViewBoard}>
            View board
          </Button>
          <Button onClick={onNewGame}>{newGameLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface ConfirmProps {
  open: boolean
  online: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function NewGameConfirm({ open, online, onOpenChange, onConfirm }: ConfirmProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-sm">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-semibold">{online ? 'Leave this game?' : 'Abandon this game?'}</AlertDialogTitle>
          <AlertDialogDescription>{online ? 'Your opponent will be disconnected. The game ends.' : 'The game in progress will be lost. Games are not saved.'}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep playing</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{online ? 'Leave game' : 'New game'}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
